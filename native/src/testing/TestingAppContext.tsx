import React, { ReactElement, ReactNode } from 'react'

import { AppContext, AppContextType } from '../contexts/AppContext'
import { defaultSettings, SettingsType } from '../utils/AppSettings'

type TestingAppContextParams = { settings?: Partial<SettingsType> } & Omit<Partial<AppContextType>, 'settings'>

export const testingAppContext = ({
  settings = {},
  regionCode = 'augsburg',
  languageCode = 'de',
  changeRegionCode = jest.fn(),
  changeLanguageCode = jest.fn(),
  changeApiUrl = jest.fn(),
  updateSettings = jest.fn(),
  updateChatSettings = jest.fn(),
}: TestingAppContextParams): AppContextType => ({
  settings: { ...defaultSettings, ...settings },
  regionCode,
  languageCode,
  updateSettings,
  updateChatSettings,
  changeRegionCode,
  changeLanguageCode,
  changeApiUrl,
})

const TestingAppContextProvider = ({
  children,
  ...props
}: { children: ReactNode } & TestingAppContextParams): ReactElement => {
  const context = testingAppContext(props)
  return <AppContext.Provider value={context}>{children}</AppContext.Provider>
}

export default TestingAppContextProvider
