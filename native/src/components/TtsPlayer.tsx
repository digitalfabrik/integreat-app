import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import { KeyboardStickyView } from 'react-native-keyboard-controller'
import { TouchableRipple } from 'react-native-paper'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import styled, { useTheme } from 'styled-components/native'

import buildConfig from '../constants/buildConfig'
import { isRTLText } from '../constants/contentDirection'
import dimensions from '../constants/dimensions'
import useHorizontalSafeAreaInsets from '../hooks/useHorizontalSafeAreaInsets'
import { elevatedStyle } from '../utils/styles'
import Icon from './base/Icon'
import IconButton from './base/IconButton'
import Text from './base/Text'

const StyledTtsPlayer = styled.View(({ theme }) => ({
  backgroundColor: theme.colors.surfaceVariant,
  borderRadius: 8,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  marginBlock: 8,
  paddingTop: 32,
  paddingHorizontal: 24,
  paddingBottom: 24,
  gap: 12,
  ...elevatedStyle(theme),
}))

const StyledPanel = styled.View({
  display: 'flex',
  flexDirection: 'row',
  direction: 'ltr',
  alignItems: 'center',
  gap: 20,
})

const StyledPlayIconButton = styled(IconButton)<{ disabled?: boolean }>(({ theme, disabled }) => ({
  backgroundColor: disabled ? theme.colors.onSurfaceDisabled : theme.colors.surfaceVariant,
  width: 70,
  height: 50,
  borderRadius: 50,
  ...elevatedStyle(theme),
}))

const styles = StyleSheet.create({
  TouchableRippleStyle: {
    flexDirection: 'row',
    gap: 5,
    borderRadius: 25,
    alignItems: 'center',
    padding: 10,
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    padding: 12,
  },
})
type TtsPlayerProps = {
  isPlaying: boolean
  disabled: boolean
  playPrevious: () => void
  playNext: () => void
  close: () => Promise<void>
  pause: () => void
  play: () => void
  title: string
}

const TtsPlayer = ({
  isPlaying,
  playPrevious,
  playNext,
  close,
  pause,
  play,
  title,
  disabled,
}: TtsPlayerProps): ReactElement => {
  const theme = useTheme()
  const { bottom } = useSafeAreaInsets()
  const { start, end } = useHorizontalSafeAreaInsets()
  const { t } = useTranslation()
  // There shouldn't be an additional bottom navigation height for a fixed region, for ex. aschaffenburg, as it does not have bottom tab navigation
  const navigationOffset = buildConfig().featureFlags.fixedRegion ? 0 : dimensions.bottomNavigationHeight
  const bottomOffset = bottom + navigationOffset

  return (
    <KeyboardStickyView
      offset={{ closed: 0, opened: bottomOffset }}
      style={{ position: 'absolute', left: '5%', right: '5%', bottom: bottomOffset }}>
      <StyledTtsPlayer style={{ marginStart: start, marginEnd: end }} accessibilityLabel={t($ => $.tts.title)}>
        <TouchableRipple
          borderless
          role='button'
          accessibilityLabel={t($ => $.common.actions.close)}
          onPress={close}
          style={[styles.closeButton, isRTLText(title) ? { left: 0 } : { right: 0 }]}>
          <Icon source='close' />
        </TouchableRipple>
        <Text variant='h4' numberOfLines={1} style={{ alignSelf: 'center' }}>
          {title}
        </Text>
        <StyledPanel>
          <TouchableRipple
            borderless
            role='button'
            accessibilityLabel={t($ => $.common.actions.previous)}
            onPress={playPrevious}
            style={styles.TouchableRippleStyle}>
            <Icon size={28} source='rewind' />
          </TouchableRipple>
          <StyledPlayIconButton
            disabled={disabled}
            accessibilityLabel={t($ => (isPlaying ? $.tts.pause : $.tts.play))}
            onPress={() => (isPlaying ? pause() : play())}
            icon={<Icon color={theme.colors.primary} source={isPlaying ? 'pause' : 'play'} />}
          />
          <TouchableRipple
            borderless
            role='button'
            accessibilityLabel={t($ => $.common.actions.next)}
            onPress={playNext}
            style={styles.TouchableRippleStyle}>
            <Icon size={28} source='fast-forward' />
          </TouchableRipple>
        </StyledPanel>
      </StyledTtsPlayer>
    </KeyboardStickyView>
  )
}

export default TtsPlayer
