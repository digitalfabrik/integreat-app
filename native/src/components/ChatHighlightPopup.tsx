import React, { ReactElement } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Avatar as PaperAvatar, IconButton, overlay, Surface } from 'react-native-paper'
import Animated, { Keyframe } from 'react-native-reanimated'
import styled from 'styled-components/native'

import buildConfig, { buildConfigAssets } from '../constants/buildConfig'
import useRegionAppContext from '../hooks/useRegionAppContext'
import Icon from './base/Icon'
import Text from './base/Text'

const AVATAR_SIZE = 24
const AVATAR_ICON_SIZE = 22
const APPEAR_DURATION = 200

const appear = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.5 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
})

const StyledSurface = styled(Animated.createAnimatedComponent(Surface))(({ theme }) => ({
  maxWidth: 256,
  marginBottom: 16,
  padding: 16,
  gap: 8,
  borderRadius: 16,
  backgroundColor: overlay(2, theme.colors.surface),
}))

const Tail = styled.View(({ theme }) => ({
  position: 'absolute',
  bottom: -8,
  right: 16,
  width: 16,
  height: 16,
  backgroundColor: overlay(2, theme.colors.surface),
  transform: 'rotate(45deg)',
}))

const Header = styled.View({
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
})

const Avatar = styled(PaperAvatar.Icon)(({ theme }) => ({
  backgroundColor: theme.colors.tertiaryDark,
}))

const avatarIcon = () => (
  <Icon
    icon={buildConfigAssets().LoadingImage}
    style={{ width: AVATAR_ICON_SIZE, height: AVATAR_ICON_SIZE }}
    overrideFillColors='white'
  />
)

type ChatHighlightPopupProps = {
  chatName: string
}

const ChatHighlightPopup = ({ chatName }: ChatHighlightPopupProps): ReactElement | null => {
  const { t } = useTranslation()
  const { settings, updateSettings } = useRegionAppContext()

  if (settings.chatHighlightPopupDismissed) {
    return null
  }

  return (
    <StyledSurface elevation={2} entering={appear.duration(APPEAR_DURATION)}>
      <Header>
        <Avatar size={AVATAR_SIZE} icon={avatarIcon} />
        <Text style={{ flex: 1 }} variant='body2'>
          {t($ => $.chat.highlight.title)} 👋
        </Text>
        <IconButton
          icon='close'
          size={16}
          onPress={() => updateSettings({ chatHighlightPopupDismissed: true })}
          accessibilityLabel={t($ => $.common.actions.close)}
        />
      </Header>
      <Text variant='body2'>
        <Trans
          ns='chat'
          i18nKey={$ => $.chat.highlight.description}
          values={{ name: chatName }}
          components={{
            strong: <Text style={{ fontFamily: buildConfig().fonts.native.contentFontBold }}>{chatName}</Text>,
          }}
        />
      </Text>
      <Tail />
    </StyledSurface>
  )
}

export default ChatHighlightPopup
