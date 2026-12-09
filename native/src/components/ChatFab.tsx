import { useFocusEffect } from '@react-navigation/native'
import React, { ReactElement, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { TouchableOpacity, ViewStyle } from 'react-native'
import { Badge, useTheme } from 'react-native-paper'
import styled from 'styled-components/native'

import { CHAT_DEFAULT_POLLING_INTERVAL, CHAT_ROUTE, getChatName } from 'shared'
import { createChatMessagesEndpoint, useLoadFromEndpoint } from 'shared/api'

import buildConfig from '../constants/buildConfig'
import useNavigate from '../hooks/useNavigate'
import useRegionAppContext from '../hooks/useRegionAppContext'
import { determineApiUrl } from '../utils/helpers'
import { elevatedStyle } from '../utils/styles'
import ChatHighlightPopup from './ChatHighlightPopup'
import Icon from './base/Icon'

const Container = styled.View({
  position: 'absolute',
  right: 0,
  margin: 16,
  alignItems: 'flex-end',
})

const TouchableFab = styled(TouchableOpacity)(({ theme }) => ({
  width: 56,
  height: 56,
  borderRadius: '30%',
  backgroundColor: theme.colors.primary,
  justifyContent: 'center',
  alignItems: 'center',
  ...elevatedStyle(theme),
}))

const StyledBadge = styled(Badge)({
  position: 'absolute',
  right: -8,
  bottom: 44,
})

type ChatUnreadBadgeProps = {
  regionCode: string
  languageCode: string
  chatId: string
  seenMessages: number
}

const ChatUnreadBadge = ({
  regionCode,
  languageCode,
  chatId,
  seenMessages,
}: ChatUnreadBadgeProps): ReactElement | null => {
  const { t } = useTranslation()
  const { data, refresh } = useLoadFromEndpoint(createChatMessagesEndpoint, determineApiUrl, {
    regionCode,
    languageCode,
    chatId,
  })

  useFocusEffect(
    useCallback(() => {
      const interval = setInterval(refresh, CHAT_DEFAULT_POLLING_INTERVAL)
      return () => clearInterval(interval)
    }, [refresh]),
  )

  const incomingMessageCount = data?.messages.filter(message => !message.userIsAuthor).length ?? 0
  const unreadMessageCount = incomingMessageCount - seenMessages

  if (unreadMessageCount <= 0) {
    return null
  }

  return (
    <StyledBadge accessibilityLabel={t($ => $.chat.unread, { count: unreadMessageCount })}>
      {unreadMessageCount}
    </StyledBadge>
  )
}

type ChatFabProps = {
  style?: ViewStyle
}

const ChatFab = ({ style }: ChatFabProps): ReactElement => {
  const { regionCode, languageCode, settings } = useRegionAppContext()
  const chatSettings = settings.chat[regionCode]
  const { navigation } = useNavigate()
  const theme = useTheme()

  return (
    <Container style={style}>
      <ChatHighlightPopup chatName={getChatName(buildConfig().appName)} />
      <TouchableFab
        accessibilityRole='button'
        activeOpacity={0.9}
        onPress={() => navigation.navigate(CHAT_ROUTE)}
        accessibilityLabel={getChatName(buildConfig().appName)}>
        <Icon size={24} source='forum-outline' color={theme.colors.onPrimary} />
      </TouchableFab>
      {chatSettings && (
        <ChatUnreadBadge
          regionCode={regionCode}
          languageCode={languageCode}
          chatId={chatSettings.id}
          seenMessages={chatSettings.seenMessages}
        />
      )}
    </Container>
  )
}

export default ChatFab
