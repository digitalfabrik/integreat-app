import RefreshIcon from '@mui/icons-material/Refresh'
import Alert from '@mui/material/Alert'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import { styled } from '@mui/material/styles'
import React, { ReactElement, SetStateAction, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Rating, RATING_NEGATIVE, SendingStatusType, SNACKBAR_AUTO_HIDE_DURATION } from 'shared'
import {
  ChatMessageModel,
  ChatMessagesReturn,
  createSendChatMessageEndpoint,
  fromError,
  loadFromEndpoint,
  NotFoundError,
  RegionModel,
  SerializedChatMessage,
} from 'shared/api'

import { cmsApiBaseUrl } from '../constants/urls'
import useLocalStorage, { CHAT_PRIVACY_POLICIES_STORAGE_KEY } from '../hooks/useLocalStorage'
import { UseQueryFromEndpointReturn } from '../hooks/useQueryFromEndpoint'
import { CHAT_FEEDBACK_SENT_STORAGE_KEY, createChatFeedbackNote } from '../utils/chat'
import { captureError } from '../utils/sentry'
import ChatConversation from './ChatConversation'
import ChatInput from './ChatInput'
import { getErrorMessage } from './FailureSwitcher'
import PrivacyCheckbox from './PrivacyCheckbox'
import H1 from './base/H1'

const Container = styled(Stack)({
  height: '100%',
  gap: 8,
}) as typeof Stack

type ChatProps = {
  response: UseQueryFromEndpointReturn<ChatMessagesReturn>
  serializedUnsyncedMessages: SerializedChatMessage[]
  setUnsyncedMessages: (messages: SetStateAction<SerializedChatMessage[]>) => void
  chatId: string
  region: RegionModel
  languageCode: string
  openUrl: ((url: string) => void) | null
}

const Chat = ({
  response,
  setUnsyncedMessages,
  serializedUnsyncedMessages,
  chatId,
  region,
  languageCode,
  openUrl,
}: ChatProps): ReactElement => {
  const [sendingError, setSendingError] = useState<Error | null>(null)
  const [textInput, setTextInput] = useState<string>('')
  const { t } = useTranslation()
  const [rating, setRating] = useState<Rating | null>(null)
  const [comment, setComment] = useState<string>('')
  const [sendingStatus, setSendingStatus] = useState<SendingStatusType>('idle')
  const [dismissedAnswerCreated, setDismissedAnswerCreated] = useState<number | null>(null)

  useEffect(() => {
    if (sendingStatus !== 'successful' && sendingStatus !== 'failed') {
      return undefined
    }
    const timeout = setTimeout(() => setSendingStatus('idle'), SNACKBAR_AUTO_HIDE_DURATION)
    return () => clearTimeout(timeout)
  }, [sendingStatus])

  const unsyncedMessages = serializedUnsyncedMessages.map(ChatMessageModel.deserialize)

  const [acceptedPrivacyPolicies, setAcceptedPrivacyPolicies] = useLocalStorage<Record<string, boolean>>({
    key: CHAT_PRIVACY_POLICIES_STORAGE_KEY,
    initialValue: {},
  })
  const privacyPolicyAccepted = acceptedPrivacyPolicies[region.code] ?? false
  const acceptCustomPrivacyPolicy = () =>
    setAcceptedPrivacyPolicies({ ...acceptedPrivacyPolicies, [region.code]: true })

  const [feedbackSentAt, setFeedbackSentAt] = useLocalStorage<Record<string, number>>({
    key: CHAT_FEEDBACK_SENT_STORAGE_KEY,
    initialValue: {},
  })
  const lastFeedbackSentAt = feedbackSentAt[chatId]

  const { setData, data, isPending, refetch } = response
  const botTyping = data?.botTyping ?? false
  const messages = [...(data?.messages ?? []), ...unsyncedMessages].sort(
    (a, b) => a.created.toMillis() - b.created.toMillis(),
  )
  // If no message has been sent yet, fetching the messages yields a 404 not found error
  const error = response.error instanceof NotFoundError ? null : response.error

  const submitMessage = async (
    message: string,
    { onSuccess, isRetry = false }: { onSuccess?: () => void; isRetry?: boolean } = {},
  ) => {
    try {
      const newData = await loadFromEndpoint(createSendChatMessageEndpoint, cmsApiBaseUrl, {
        regionCode: region.code,
        languageCode,
        chatId,
        message,
      })
      setData(newData)
      onSuccess?.()
      setSendingError(null)
      refetch().catch(captureError)
    } catch (error) {
      setSendingError(error instanceof Error ? error : new Error())
      if (!isRetry) {
        setUnsyncedMessages(previous => [...previous, ChatMessageModel.unsyncedMessage(message)])
      }
    }
  }

  const onSubmit = () => {
    submitMessage(textInput).catch(captureError)
    setTextInput('')
    // A new question starts a new feedback round, a leftover rating must not be carried over to the next answer
    setRating(null)
    setComment('')
  }

  const retry = async () => {
    await refetch()
    setSendingError(null)
  }

  const retrySend = (message: ChatMessageModel) => {
    submitMessage(message.content, {
      onSuccess: () => {
        setUnsyncedMessages(serializedUnsyncedMessages.filter(serialized => serialized.id !== message.id))
      },
      isRetry: true,
    }).catch(captureError)
  }

  // Feedback is only asked once the bot finished answering and as long as the user didn't ask something new
  const lastMessage = messages[messages.length - 1]
  const lastAnswerCreated =
    lastMessage !== undefined && !lastMessage.userIsAuthor && !botTyping ? lastMessage.created.toMillis() : undefined
  const lastAnswerRated =
    lastAnswerCreated !== undefined && lastFeedbackSentAt !== undefined && lastAnswerCreated <= lastFeedbackSentAt
  const lastAnswerDismissed =
    lastAnswerCreated !== undefined && dismissedAnswerCreated !== null && lastAnswerCreated <= dismissedAnswerCreated
  // The success alert replaces the feedback, a negative rating keeps it open until a comment is sent
  const showFeedback =
    lastAnswerCreated !== undefined &&
    !lastAnswerDismissed &&
    sendingStatus !== 'successful' &&
    (!lastAnswerRated || rating !== null)

  const closeFeedback = () => {
    if (lastAnswerCreated !== undefined) {
      setDismissedAnswerCreated(lastAnswerCreated)
    }
    setRating(null)
    setComment('')
  }

  const submitFeedback = (newRating: Rating, newComment = ''): void => {
    const ratedAnswerCreated = lastAnswerCreated ?? Date.now()
    setRating(newRating)
    setSendingStatus('sending')

    const request = async () => {
      // Feedback is sent as internal note, so it is only visible to the consultants in Zammad
      await loadFromEndpoint(createSendChatMessageEndpoint, cmsApiBaseUrl, {
        regionCode: region.code,
        languageCode,
        chatId,
        message: createChatFeedbackNote(newRating, newComment),
        internal: true,
      })
      setFeedbackSentAt({ ...feedbackSentAt, [chatId]: ratedAnswerCreated })

      // After a negative rating the text field stays open, so a comment can still be added
      const done = newRating !== RATING_NEGATIVE || newComment.trim().length > 0
      if (done) {
        setRating(null)
        setComment('')
      }
      setSendingStatus(done ? 'successful' : 'idle')
    }

    request().catch(err => {
      captureError(err)
      setSendingStatus('failed')
    })
  }

  if (!privacyPolicyAccepted) {
    return (
      <Container>
        <Stack sx={{ paddingInline: 3, gap: 1 }}>
          <H1>{t($ => $.common.privacy.title)}</H1>
          {t($ => $.common.privacy.required)}
          <PrivacyCheckbox
            language={languageCode}
            checked={false}
            setChecked={acceptCustomPrivacyPolicy}
            url={region.chatPrivacyPolicyUrl}
          />
        </Stack>
      </Container>
    )
  }

  return (
    <Container sx={{ justifyContent: 'space-between' }}>
      <ChatConversation
        retrySend={retrySend}
        messages={messages}
        botTyping={botTyping}
        loading={isPending}
        openUrl={openUrl}
        showFeedback={showFeedback}
        rating={rating}
        comment={comment}
        onCommentChanged={setComment}
        onSubmitFeedback={submitFeedback}
        sendingStatus={sendingStatus}
        closeAlert={() => setSendingStatus('idle')}
        onCloseFeedback={closeFeedback}
      />
      <Stack sx={{ paddingInline: 2, gap: 1 }}>
        {(error || sendingError) && (
          <Alert
            severity='error'
            action={
              <Tooltip title={t($ => $.error.tryAgain)}>
                <IconButton onClick={retry} aria-label={t($ => $.error.tryAgain)} size='small'>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            }>
            {getErrorMessage(fromError(error ?? sendingError), t)}
          </Alert>
        )}
        <ChatInput value={textInput} setValue={setTextInput} onSubmit={onSubmit} region={region} />
      </Stack>
    </Container>
  )
}

export default Chat
