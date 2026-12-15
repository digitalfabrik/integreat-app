import CheckBoxOutlined from '@mui/icons-material/CheckBoxOutlined'
import CloseIcon from '@mui/icons-material/Close'
import SendIcon from '@mui/icons-material/Send'
import ThumbDownIcon from '@mui/icons-material/ThumbDown'
import ThumbUpIcon from '@mui/icons-material/ThumbUp'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton, { toggleButtonClasses } from '@mui/material/ToggleButton'
import ToggleButtonGroup, { toggleButtonGroupClasses } from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import React, { ReactElement, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  DEFAULT_ROWS_NUMBER,
  Rating,
  RATING_NEGATIVE,
  RATING_POSITIVE,
  SendingStatusType,
  SNACKBAR_AUTO_HIDE_DURATION,
} from 'shared'
import { ChatMessageModel } from 'shared/api'

import useLocalStorage from '../hooks/useLocalStorage'
import { CHAT_FEEDBACK_SENT_STORAGE_KEY, createChatCommentNote, createChatRatingNote } from '../utils/chat'
import { captureError } from '../utils/sentry'

const Container = styled(Stack)(({ theme }) => ({
  position: 'relative',
  gap: theme.spacing(2),
  padding: theme.spacing(3),
  marginLeft: 44,
  width: '66%',
  backgroundColor: theme.palette.background.accent,
  borderRadius: 8,
}))

const CloseButton = styled(IconButton)(({ theme }) => ({
  position: 'absolute',
  top: theme.spacing(1),
  right: theme.spacing(1),
}))

const StyledToggleButtonGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  display: 'flex',
  width: '100%',
  justifyContent: 'space-between',
  gap: theme.spacing(1),

  [`& .${toggleButtonGroupClasses.grouped}`]: {
    border: `1px solid ${theme.palette.primary.main}`,
    borderRadius: 4,
  },
}))

const StyledToggleButton = styled(ToggleButton)(({ theme }) => ({
  flex: '1 1 120px',
  maxWidth: 184,
  height: 42,
  gap: theme.spacing(1),
  backgroundColor: theme.palette.background.default,
  color: theme.palette.primary.main,

  [`&.${toggleButtonClasses.selected}`]: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
  },
}))

const StyledAlert = styled(Alert)({
  maxWidth: '66%',
  marginLeft: '48px',
})

type ChatFeedbackProps = {
  chatId: string
  lastMessage: ChatMessageModel
  botTyping: boolean
  sendNote: (note: string) => Promise<void>
}

const ChatFeedback = ({ chatId, lastMessage, botTyping, sendNote }: ChatFeedbackProps): ReactElement | null => {
  const { t } = useTranslation()
  const [rating, setRating] = useState<Rating | null>(null)
  const [comment, setComment] = useState<string>('')
  const [closed, setClosed] = useState<boolean>(false)
  const [sendingStatus, setSendingStatus] = useState<SendingStatusType>('idle')
  const [feedbackSentAt, setFeedbackSentAt] = useLocalStorage<Record<string, number>>({
    key: CHAT_FEEDBACK_SENT_STORAGE_KEY,
    initialValue: {},
  })

  useEffect(() => {
    if (sendingStatus !== 'successful' && sendingStatus !== 'failed') {
      return undefined
    }
    const timeout = setTimeout(() => setSendingStatus('idle'), SNACKBAR_AUTO_HIDE_DURATION)
    return () => clearTimeout(timeout)
  }, [sendingStatus])

  if (lastMessage.userIsAuthor || botTyping) {
    return null
  }

  const sending = sendingStatus === 'sending'
  const answerCreated = lastMessage.created.toMillis()
  const lastFeedbackSentAt = feedbackSentAt[chatId]
  // All answers up to the last feedback count as rated, so one timestamp per chat is enough
  const answerRated = lastFeedbackSentAt !== undefined && answerCreated <= lastFeedbackSentAt
  // After a negative rating the feedback stays open, so a comment can still be added
  const showFeedback = !closed && (!answerRated || rating === RATING_NEGATIVE)
  const canSendComment = comment.trim().length > 0 && !sending

  const sendFeedbackNote = (note: string, onSuccess: () => void) => {
    setSendingStatus('sending')
    sendNote(note)
      .then(onSuccess)
      .catch(error => {
        captureError(error)
        setSendingStatus('failed')
      })
  }

  const handleRatingChange = (_: React.MouseEvent<HTMLElement>, newRating: Rating | null) => {
    if (newRating === null || newRating === rating) {
      return
    }
    sendFeedbackNote(createChatRatingNote(newRating), () => {
      setRating(newRating)
      setFeedbackSentAt({ ...feedbackSentAt, [chatId]: answerCreated })
      setSendingStatus(newRating === RATING_NEGATIVE ? 'idle' : 'successful')
    })
  }

  const handleSendComment = () => {
    if (!canSendComment) {
      return
    }
    sendFeedbackNote(createChatCommentNote(comment), () => {
      setClosed(true)
      setSendingStatus('successful')
    })
  }

  const closeAlert = () => setSendingStatus('idle')

  return (
    <>
      {showFeedback && (
        <Container>
          <CloseButton onClick={() => setClosed(true)} aria-label={t($ => $.common.actions.close)} size='small'>
            <CloseIcon fontSize='small' />
          </CloseButton>
          <Stack sx={{ gap: 1, width: '100%' }}>
            <Typography variant='subtitle2' id='toggleQuestion'>
              {t($ => $.chat.feedback.question)}
            </Typography>
            <StyledToggleButtonGroup
              exclusive
              value={rating}
              onChange={handleRatingChange}
              disabled={sending}
              aria-describedby='toggleQuestion'>
              <StyledToggleButton value={RATING_POSITIVE} size='small'>
                <ThumbUpIcon />
                {t($ => $.chat.feedback.yes)}
              </StyledToggleButton>
              <StyledToggleButton value={RATING_NEGATIVE} size='small'>
                <ThumbDownIcon />
                {t($ => $.chat.feedback.no)}
              </StyledToggleButton>
            </StyledToggleButtonGroup>
          </Stack>
          {rating === RATING_NEGATIVE && (
            <Stack sx={{ gap: 1 }}>
              <Stack>
                <Typography variant='subtitle2'>{t($ => $.chat.feedback.additionalQuestion)}</Typography>
                <Typography variant='subtitle2'>{t($ => $.chat.feedback.shareOpinion)}</Typography>
              </Stack>
              <TextField
                fullWidth
                multiline
                rows={DEFAULT_ROWS_NUMBER}
                size='small'
                value={comment}
                disabled={sending}
                onChange={event => setComment(event.target.value)}
                placeholder={t($ => $.chat.feedback.placeholder)}
              />
              <Button
                variant='contained'
                startIcon={<SendIcon />}
                onClick={handleSendComment}
                disabled={!canSendComment}>
                {t($ => $.feedback.give)}
              </Button>
            </Stack>
          )}
        </Container>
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
    </>
  )
}

export default ChatFeedback
