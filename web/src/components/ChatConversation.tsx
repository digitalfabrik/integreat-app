import CheckBoxOutlined from '@mui/icons-material/CheckBoxOutlined'
import Alert from '@mui/material/Alert'
import List from '@mui/material/List'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import React, { ReactElement, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { parseHTML, Rating, SendingStatusType } from 'shared'
import { ChatMessageModel } from 'shared/api'

import ChatFeedback from './ChatFeedback'
import ChatMessage from './ChatMessage'
import LiveAnnouncer from './LiveAnnouncer'
import SkeletonChatConversation from './SkeletonChatConversation'
import TypingIndicator from './TypingIndicator'

const StyledList = styled(List)({
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
})

const StyledAlert = styled(Alert)({
  maxWidth: '420px',
  marginLeft: '48px',
})

type ChatConversationProps = {
  retrySend: (message: ChatMessageModel) => void
  messages: ChatMessageModel[]
  botTyping: boolean
  loading?: boolean
  openUrl: ((url: string) => void) | null
  showFeedback: boolean
  rating: Rating | null
  comment: string
  onCommentChanged: (comment: string) => void
  onSubmitFeedback: (rating: Rating, comment?: string) => void
  sendingStatus: SendingStatusType
  closeAlert: () => void
  onCloseFeedback: () => void
}

const ChatConversation = ({
  retrySend,
  messages,
  botTyping,
  loading,
  openUrl,
  showFeedback,
  rating,
  comment,
  onCommentChanged,
  onSubmitFeedback,
  sendingStatus,
  closeAlert,
  onCloseFeedback,
}: ChatConversationProps): ReactElement => {
  const [messagesCount, setMessagesCount] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { t } = useTranslation()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (messagesCount < messages.length) {
      scrollToBottom()
      setMessagesCount(messages.length)
    }
  }, [messages, messagesCount])

  useEffect(() => {
    if (botTyping) {
      scrollToBottom()
    }
  }, [botTyping])

  const lastMessage = messages[messages.length - 1]
  const lastMessageText = lastMessage ? parseHTML(lastMessage.content, true) : ''

  if (messages.length === 0 && !loading) {
    return (
      <Stack sx={{ paddingInline: 3, gap: 1, paddingTop: 2 }}>
        <Typography variant='subtitle1'>{t($ => $.chat.description)}</Typography>
      </Stack>
    )
  }

  return (
    <Stack sx={{ padding: 2, gap: 2, overflow: 'auto' }}>
      <LiveAnnouncer message={lastMessageText} />
      {loading ? (
        <SkeletonChatConversation />
      ) : (
        <>
          <StyledList disablePadding>
            {messages.map((message, index) => (
              <ChatMessage
                retrySend={retrySend}
                message={message}
                key={message.id}
                previousMessage={messages[index - 1]}
                openUrl={openUrl}
              />
            ))}
          </StyledList>
          <TypingIndicator isVisible={botTyping} />
          {showFeedback && (
            <ChatFeedback
              rating={rating}
              comment={comment}
              onCommentChanged={onCommentChanged}
              onSubmitFeedback={onSubmitFeedback}
              sendingStatus={sendingStatus}
              onClose={onCloseFeedback}
            />
          )}
          {sendingStatus === 'successful' && (
            <StyledAlert
              severity='success'
              variant='standard'
              iconMapping={{ success: <CheckBoxOutlined fontSize='inherit' /> }}
              onClose={closeAlert}>
              {t($ => $.feedback.thanks.title)}
            </StyledAlert>
          )}
          {sendingStatus === 'failed' && (
            <StyledAlert severity='error' variant='standard' onClose={closeAlert}>
              {t($ => $.error.unknownError)}
            </StyledAlert>
          )}
          <div ref={messagesEndRef} />
        </>
      )}
    </Stack>
  )
}

export default ChatConversation
