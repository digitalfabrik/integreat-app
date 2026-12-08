import React, { ReactElement, useContext, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Share } from 'react-native'
import { IconButton, Menu, useTheme } from 'react-native-paper'

import { CHAT_ROUTE, FEEDBACK_ROUTE, SETTINGS_ROUTE } from 'shared'

import { BaseNavigationProps } from '../constants/NavigationTypes'
import buildConfig from '../constants/buildConfig'
import { AppContext } from '../contexts/AppContext'
import useSnackbar from '../hooks/useSnackbar'
import { withDividers } from '../utils'
import useOpenExternalUrl from '../utils/openExternalUrl'
import { captureError } from '../utils/sentry'
import HeaderMenuItem from './HeaderMenuItem'
import QrCodeModal from './QrCodeModal'

type HeaderMenuProps = {
  navigation: BaseNavigationProps
  routeName: string
  feedbackSlug?: string
  feedbackQuery?: string
  visible: boolean
  setVisible: (visible: boolean) => void
  menuItems?: ReactElement[]
  shareUrl?: string
  pageTitle?: string | null
}

const HeaderMenu = ({
  navigation,
  routeName,
  feedbackSlug,
  feedbackQuery,
  menuItems = [],
  shareUrl,
  pageTitle,
  visible,
  setVisible,
}: HeaderMenuProps): ReactElement | null => {
  const theme = useTheme()
  const { t } = useTranslation()
  const showSnackbar = useSnackbar()
  const openExternalUrl = useOpenExternalUrl()
  const [qrModalVisible, setQrModalVisible] = useState(false)
  const { languageCode, regionCode } = useContext(AppContext)

  const closeMenu = () => setVisible(false)

  const share = async () => {
    if (!shareUrl) {
      return
    }

    const title = pageTitle ?? buildConfig().appName
    const message = t($ => $.share.message, {
      message: `${title}\n${shareUrl}`,
      interpolation: {
        escapeValue: false,
      },
    })

    try {
      await Share.share({ message, title })
    } catch (e) {
      showSnackbar({ text: t($ => $.error.unknownError) })
      captureError(e)
    }
  }

  const navigateToFeedback = () =>
    navigation.navigate(FEEDBACK_ROUTE, {
      routeName,
      language: languageCode,
      regionCode,
      slug: feedbackSlug,
      query: feedbackQuery,
    })

  const items = [
    ...(routeName !== FEEDBACK_ROUTE && routeName !== CHAT_ROUTE
      ? [
          <HeaderMenuItem
            key='feedback'
            title={t($ => $.feedback.title)}
            onPress={navigateToFeedback}
            closeMenu={closeMenu}
            icon='comment-text-outline'
          />,
        ]
      : []),
    ...menuItems,
    ...(shareUrl?.toLowerCase().includes('.pdf')
      ? [
          <HeaderMenuItem
            key='openExternal'
            title={t($ => $.common.actions.openExternal)}
            onPress={() => openExternalUrl(shareUrl)}
            closeMenu={closeMenu}
            icon='open-in-new'
          />,
        ]
      : []),
    ...(shareUrl
      ? [
          <HeaderMenuItem
            key='share'
            title={t($ => $.share.title)}
            onPress={share}
            closeMenu={closeMenu}
            icon='share-variant'
          />,
          <HeaderMenuItem
            key='qr'
            title={t($ => $.share.qr.label)}
            onPress={() => setQrModalVisible(true)}
            closeMenu={closeMenu}
            icon='qrcode'
          />,
        ]
      : []),
    ...(routeName !== SETTINGS_ROUTE
      ? [
          <HeaderMenuItem
            key='settings'
            title={t($ => $.settings.title)}
            onPress={() => navigation.navigate(SETTINGS_ROUTE)}
            closeMenu={closeMenu}
            icon='cog-outline'
          />,
        ]
      : []),
  ]

  return (
    <>
      <Menu
        // Menu component closes and fails to open again on re-render
        // https://github.com/callstack/react-native-paper/issues/4763#issuecomment-3427895632
        key={Number(visible)}
        visible={visible}
        onDismiss={() => setVisible(false)}
        overlayAccessibilityLabel={t($ => $.common.actions.close)}
        statusBarHeight={0}
        style={{ width: 256 }}
        contentStyle={{
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: theme.colors.surface,
        }}
        anchorPosition='bottom'
        anchor={
          <IconButton
            icon='dots-vertical'
            iconColor={theme.colors.onSurface}
            onPress={() => setVisible(!visible)}
            accessibilityLabel={t($ => $.settings.title)}
            accessibilityState={{ expanded: visible }}
            testID='header-overflow-menu-button'
          />
        }>
        {withDividers(items)}
      </Menu>
      {!!shareUrl && (
        <QrCodeModal
          modalVisible={qrModalVisible}
          closeModal={() => setQrModalVisible(false)}
          title={t($ => $.share.qr.title)}
          description={t($ => $.share.qr.description)}
          content={shareUrl}
        />
      )}
    </>
  )
}

export default HeaderMenu
