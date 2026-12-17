import React, { ReactElement, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { hasProp, uuid } from 'shared'

import buildConfig from '../constants/buildConfig'
import appSettings, { ChatRegionSettings, defaultSettings, SettingsType } from '../utils/AppSettings'
import dataContainer from '../utils/DefaultDataContainer'
import { subscribeNews, unsubscribeNews } from '../utils/PushNotificationsManager'
import { captureError } from '../utils/sentry'
import { AppContext } from './AppContext'

type AppContextProviderProps = {
  children: ReactElement
}

const AppContextProvider = ({ children }: AppContextProviderProps): ReactElement | null => {
  const [settings, setSettings] = useState<SettingsType | null>(null)
  const allowPushNotifications = !!settings?.allowPushNotifications
  const regionCode = settings?.selectedCity ?? null
  const languageCode = settings?.contentLanguage
  const apiUrlOverride = settings?.apiUrlOverride ?? null
  const { i18n } = useTranslation()
  const uiLanguage = i18n.languages[0]

  useEffect(() => {
    appSettings.loadSettings().then(setSettings).catch(captureError)
  }, [])

  const updateSettings = useCallback(
    (newSettings: Partial<SettingsType> | ((oldSettings: SettingsType) => Partial<SettingsType>)) => {
      setSettings(oldSettings => {
        const settings = typeof newSettings === 'function' ? newSettings(oldSettings ?? defaultSettings) : newSettings
        appSettings.setSettings(settings).catch(captureError)
        return oldSettings ? { ...oldSettings, ...settings } : null
      })
    },
    [],
  )

  const changeRegionCode = useCallback(
    (newRegionCode: string | null): void => {
      updateSettings({ selectedCity: newRegionCode })
      if (languageCode && regionCode) {
        unsubscribeNews(regionCode, languageCode, apiUrlOverride).catch(captureError)
      }
      if (languageCode && newRegionCode) {
        subscribeNews({ regionCode: newRegionCode, languageCode, apiUrlOverride, allowPushNotifications }).catch(
          captureError,
        )
      }
    },
    [updateSettings, regionCode, languageCode, apiUrlOverride, allowPushNotifications],
  )

  const changeLanguageCode = useCallback(
    (newLanguageCode: string): void => {
      updateSettings({ contentLanguage: newLanguageCode })
      if (regionCode && languageCode) {
        unsubscribeNews(regionCode, languageCode, apiUrlOverride).catch(captureError)
      }
      if (regionCode) {
        subscribeNews({ regionCode, languageCode: newLanguageCode, apiUrlOverride, allowPushNotifications }).catch(
          captureError,
        )
      }
    },
    [updateSettings, regionCode, languageCode, apiUrlOverride, allowPushNotifications],
  )

  const changeApiUrl = useCallback(
    (newApiUrl: string): void => {
      updateSettings({ apiUrlOverride: newApiUrl })
      if (regionCode && languageCode) {
        unsubscribeNews(regionCode, languageCode, apiUrlOverride).catch(captureError)
        subscribeNews({ regionCode, languageCode, apiUrlOverride: newApiUrl, allowPushNotifications }).catch(
          captureError,
        )
      }
    },
    [updateSettings, regionCode, languageCode, apiUrlOverride, allowPushNotifications],
  )

  const updateChatSettings = useCallback(
    (newChatSettings: Partial<ChatRegionSettings>): void => {
      if (!regionCode) {
        return
      }
      updateSettings(oldSettings => {
        const chatRegionSettings = oldSettings.chat[regionCode] ?? { id: uuid(), seenMessages: 0 }
        return { chat: { ...oldSettings.chat, [regionCode]: { ...chatRegionSettings, ...newChatSettings } } }
      })
    },
    [updateSettings, regionCode],
  )

  useEffect(() => {
    if (regionCode) {
      dataContainer.storeLastUsage(regionCode).catch(captureError)
    }
  }, [regionCode])

  useEffect(() => {
    const { fixedRegion } = buildConfig().featureFlags
    if (settings && regionCode !== fixedRegion && fixedRegion) {
      changeRegionCode(fixedRegion)
    }
  }, [settings, regionCode, changeRegionCode])

  useEffect(() => {
    if (settings && !languageCode && uiLanguage) {
      changeLanguageCode(uiLanguage)
    }
  }, [settings, changeLanguageCode, languageCode, uiLanguage])

  const appContext = useMemo(
    () => ({
      settings,
      regionCode,
      languageCode,
      updateSettings,
      changeRegionCode,
      changeLanguageCode,
      changeApiUrl,
      updateChatSettings,
    }),
    [
      settings,
      regionCode,
      languageCode,
      updateSettings,
      updateChatSettings,
      changeRegionCode,
      changeLanguageCode,
      changeApiUrl,
    ],
  )

  return hasProp(appContext, 'settings') && hasProp(appContext, 'languageCode') ? (
    <AppContext.Provider value={appContext}>{children}</AppContext.Provider>
  ) : null
}

export default AppContextProvider
