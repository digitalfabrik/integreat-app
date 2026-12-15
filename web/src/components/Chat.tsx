import RefreshIcon from '@mui/icons-material/Refresh'
import Alert from '@mui/material/Alert'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import { styled } from '@mui/material/styles'
import React, { ReactElement, SetStateAction, useState } from 'react'
import { useTranslation } from 'react-i18next'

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

  const unsyncedMessages = serializedUnsyncedMessages.map(ChatMessageModel.deserialize)

  const [acceptedPrivacyPolicies, setAcceptedPrivacyPolicies] = useLocalStorage<Record<string, boolean>>({
    key: CHAT_PRIVACY_POLICIES_STORAGE_KEY,
    initialValue: {},
  })
  const privacyPolicyAccepted = acceptedPrivacyPolicies[region.code] ?? false
  const acceptCustomPrivacyPolicy = () =>
    setAcceptedPrivacyPolicies({ ...acceptedPrivacyPolicies, [region.code]: true })

  const { setData, data, isPending, refetch } = response
  const botTyping = data?.botTyping ?? false
  const messages = [...(data?.messages ?? []), ...unsyncedMessages].sort(
    (a, b) => a.created.toMillis() - b.created.toMillis(),
  )
  // If no message has been sent yet, fetching the messages yields a 404 not found error
  const error = response.error instanceof NotFoundError ? null : response.error

  const sendMessage = (message: string, internal = false): Promise<ChatMessagesReturn> =>
    loadFromEndpoint(createSendChatMessageEndpoint, cmsApiBaseUrl, {
      regionCode: region.code,
      languageCode,
      chatId,
      message,
      internal,
    })

  const sendNote = async (note: string): Promise<void> => {
    await sendMessage(note, true)
  }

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
        chatId={chatId}
        retrySend={retrySend}
        sendNote={sendNote}
        messages={messages}
        botTyping={botTyping}
        loading={isPending}
        openUrl={openUrl}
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
