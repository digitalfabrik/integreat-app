import CloseIcon from '@mui/icons-material/Close'
import FastForwardIcon from '@mui/icons-material/FastForward'
import FastRewindIcon from '@mui/icons-material/FastRewind'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'

import { TTS_PLAYER_ELEMENT_ID } from '../constants/layout'
import { useScrollDimensions } from '../hooks/useDimensions'
import useUpdateDimensions from '../hooks/useUpdateDimensions'

const StyledTtsPlayer = styled('dialog')<{ bottom: number }>(({ theme, bottom }) => ({
  backgroundColor: theme.palette.background.accent,
  color: theme.palette.text.primary,
  borderRadius: 8,
  width: 300,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '32px 24px 24px',
  position: 'fixed',
  marginBottom: 12,
  bottom,
  gap: 16,
  borderColor: 'transparent',

  // Position tts player above bottom sheet
  zIndex: 10,
}))

const StyledPanel = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 20,
})

const PlayButton = styled(Button)({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  transition: 'box-shadow 0.2s ease, transform 0.1s ease',
  width: 48,
  height: 48,
  borderRadius: 48,
})

const StyledIconButton = styled(IconButton)({
  display: 'flex',
  gap: 4,
  alignItems: 'center',
})

const HeaderText = styled(Typography)({
  display: 'inline-block',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  alignSelf: 'center',
  maxWidth: '100%',
}) as typeof Typography

const CloseIconButton = styled(IconButton)({
  top: 0,
  right: 0,
  position: 'absolute',
})

type TtsPlayerProps = {
  isPlaying: boolean
  disabled: boolean
  playPrevious: () => void
  playNext: () => void
  close: () => void
  title: string
  play: () => void
  pause: () => void
}

const TtsPlayer = ({
  isPlaying,
  playPrevious,
  playNext,
  close,
  title,
  play,
  pause,
  disabled,
}: TtsPlayerProps): ReactElement => {
  const { visibleFooterHeight, bottomNavigationHeight } = useScrollDimensions()
  const { t } = useTranslation()
  useUpdateDimensions()

  return (
    <StyledTtsPlayer
      id={TTS_PLAYER_ELEMENT_ID}
      aria-label={t($ => $.tts.title)}
      aria-describedby={`${TTS_PLAYER_ELEMENT_ID}-title`}
      bottom={bottomNavigationHeight ?? visibleFooterHeight}
      open>
      <CloseIconButton onClick={close} aria-label={t($ => $.common.actions.close)}>
        <CloseIcon />
      </CloseIconButton>
      <HeaderText id={`${TTS_PLAYER_ELEMENT_ID}-title`} component='span' variant='h4'>
        {title}
      </HeaderText>
      {/* Sound player panel shouldn't be rotated in rtl */}
      <StyledPanel dir='ltr'>
        <StyledIconButton aria-label={t($ => $.common.actions.previous)} onClick={playPrevious} size='small'>
          <FastRewindIcon />
        </StyledIconButton>
        <PlayButton
          color='primary'
          sx={{ boxShadow: 3 }}
          aria-label={t($ => (isPlaying ? $.tts.pause : $.tts.play))}
          onClick={isPlaying ? pause : play}
          disabled={disabled}>
          {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
        </PlayButton>
        <StyledIconButton aria-label={t($ => $.common.actions.next)} onClick={playNext} size='small'>
          <FastForwardIcon />
        </StyledIconButton>
      </StyledPanel>
    </StyledTtsPlayer>
  )
}

export default TtsPlayer
