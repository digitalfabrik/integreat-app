import { useNetInfo } from '@react-native-community/netinfo'
import { useFocusEffect } from '@react-navigation/native'
import React, { ReactElement, useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from 'react-native-paper'

import { ChatRouteType, getChatName, uuid } from 'shared'
import { createChatMessagesEndpoint, ErrorCodes, loadFromEndpoint } from 'shared/api'

import Failure from '../components/Failure'
import HeaderMenu from '../components/HeaderMenu'
import HeaderMenuItem from '../components/HeaderMenuItem'
import ProgressSpinner from '../components/ProgressSpinner'
import WebView from '../components/WebView'
import AlertDialog from '../components/base/AlertDialog'
import Text from '../components/base/Text'
import { NavigationProps, RouteProps } from '../constants/NavigationTypes'
import buildConfig from '../constants/buildConfig'
import useHeader from '../hooks/useHeader'
import useLoadRegionContent from '../hooks/useLoadRegionContent'
import useRegionAppContext from '../hooks/useRegionAppContext'
import useSetRouteTitle from '../hooks/useSetRouteTitle'
import { determineApiUrl } from '../utils/helpers'
import { captureError } from '../utils/sentry'
import { getChatUrl } from '../utils/url'

type ChatProps = {
  route: RouteProps<ChatRouteType>
  navigation: NavigationProps<ChatRouteType>
}

const Chat = ({ route, navigation }: ChatProps): ReactElement => {
  const [menuVisible, setMenuVisible] = useState(false)
  const [newChatConfirmationVisible, setNewChatConfirmationVisible] = useState(false)
  const { isConnected } = useNetInfo()
  const { regionCode, languageCode, settings, updateChatSettings } = useRegionAppContext()
  const { data } = useLoadRegionContent({ regionCode, languageCode })
  const { t } = useTranslation()

  const chatSettings = settings.chat[regionCode]
  const chatId = chatSettings?.id ?? ''

  const chatUrl = getChatUrl({ regionCode, languageCode, chatId, theme: settings.selectedTheme })
  const availableLanguages = data?.languages.map(it => it.code)

  useEffect(() => {
    if (!chatSettings) {
      updateChatSettings({ seenMessages: 0, id: uuid() })
    }
  }, [chatSettings, updateChatSettings])

  useFocusEffect(
    useCallback(
      () => () =>
        loadFromEndpoint(createChatMessagesEndpoint, determineApiUrl, { regionCode, languageCode, chatId })
          .then(({ messages }) =>
            updateChatSettings({ seenMessages: messages.filter(message => !message.userIsAuthor).length }),
          )
          .catch(captureError),
      [chatId, regionCode, languageCode, updateChatSettings],
    ),
  )

  const menuItems = [
    <HeaderMenuItem
      key='newChat'
      title={t($ => $.chat.startNew.title)}
      onPress={() => {
        setMenuVisible(false)
        setNewChatConfirmationVisible(true)
      }}
      closeMenu={() => setNewChatConfirmationVisible(false)}
      icon='comment-plus-outline'
    />,
  ]

  const menu = (
    <HeaderMenu
      navigation={navigation}
      routeName={route.name}
      visible={menuVisible}
      setVisible={setMenuVisible}
      menuItems={menuItems}
      pageTitle={null}
    />
  )

  useHeader({ navigation, route, data, availableLanguages, menu })
  useSetRouteTitle(getChatName(buildConfig().appName))

  if (isConnected === false) {
    return <Failure code={ErrorCodes.NetworkConnectionFailed} retry={null} />
  }

  if (!chatSettings) {
    return <ProgressSpinner />
  }

  const createNewChat = () => {
    updateChatSettings({ seenMessages: 0, id: uuid() })
    setNewChatConfirmationVisible(false)
  }

  return (
    <>
      <WebView source={{ uri: chatUrl }} />
      <AlertDialog
        visible={newChatConfirmationVisible}
        close={() => setNewChatConfirmationVisible(false)}
        title={t($ => $.chat.startNew.title)}
        actions={[
          <Button key='cancel' onPress={() => setNewChatConfirmationVisible(false)} mode='outlined' style={{ flex: 1 }}>
            {t($ => $.common.actions.cancel)}
          </Button>,
          <Button key='confirm' onPress={createNewChat} mode='contained' style={{ flex: 3 }}>
            {t($ => $.chat.startNew.title)}
          </Button>,
        ]}>
        <Text>{t($ => $.chat.startNew.description)}</Text>
      </AlertDialog>
    </>
  )
}

export default Chat
