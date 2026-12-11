import CloseIcon from '@mui/icons-material/Close'
import SendIcon from '@mui/icons-material/Send'
import ThumbDownIcon from '@mui/icons-material/ThumbDown'
import ThumbUpIcon from '@mui/icons-material/ThumbUp'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton, { toggleButtonClasses } from '@mui/material/ToggleButton'
import ToggleButtonGroup, { toggleButtonGroupClasses } from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'

import { DEFAULT_ROWS_NUMBER, Rating, RATING_NEGATIVE, RATING_POSITIVE, SendingStatusType } from 'shared'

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

type ChatFeedbackButtonsProps = {
  rating: Rating | null
  comment: string
  onClose: () => void
  onCommentChanged: (comment: string) => void
  onSubmitFeedback: (rating: Rating, comment?: string) => void
  sendingStatus: SendingStatusType
}

const ChatFeedback = ({
  rating,
  sendingStatus,
  comment,
  onClose,
  onCommentChanged,
  onSubmitFeedback,
}: ChatFeedbackButtonsProps): ReactElement => {
  const { t } = useTranslation()
  const sending = sendingStatus === 'sending'
  const canSendComment = rating !== null && comment.trim().length > 0 && !sending

  const handleChange = (_: React.MouseEvent<HTMLElement>, newValue: Rating | null) => {
    if (newValue !== null && newValue !== rating) {
      onSubmitFeedback(newValue)
    }
  }

  const handleSendComment = () => {
    if (canSendComment) {
      onSubmitFeedback(rating, comment.trim())
    }
  }

  return (
    <Container>
      <CloseButton onClick={onClose} aria-label={t($ => $.common.actions.close)} size='small'>
        <CloseIcon fontSize='small' />
      </CloseButton>
      <Stack sx={{ gap: 1, width: '100%' }}>
        <Typography variant='subtitle2' id='toggleQuestion'>
          {t($ => $.chat.feedback.question)}
        </Typography>
        <StyledToggleButtonGroup
          exclusive
          value={rating}
          onChange={handleChange}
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
            onChange={event => onCommentChanged(event.target.value)}
            placeholder={t($ => $.chat.feedback.placeholder)}
          />
          <Button variant='contained' startIcon={<SendIcon />} onClick={handleSendComment} disabled={!canSendComment}>
            {t($ => $.feedback.give)}
          </Button>
        </Stack>
      )}
    </Container>
  )
}

export default ChatFeedback
