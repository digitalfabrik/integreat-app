import AsyncStorage from '@react-native-async-storage/async-storage'
import { fireEvent, waitFor } from '@testing-library/react-native'
import React, { useContext } from 'react'
import { View } from 'react-native'
import { Button } from 'react-native-paper'

import { FeatureFlagsType } from 'build-configs/BuildConfigType'

import Text from '../../components/base/Text'
import buildConfig from '../../constants/buildConfig'
import render from '../../testing/render'
import appSettings, { defaultSettings, SettingsType } from '../../utils/AppSettings'
import defaultDataContainer from '../../utils/DefaultDataContainer'
import { subscribeNews, unsubscribeNews } from '../../utils/PushNotificationsManager'
import { AppContext } from '../AppContext'
import AppContextProvider from '../AppContextProvider'

jest.mock('../../utils/PushNotificationsManager', () => ({
  subscribeNews: jest.fn(async () => undefined),
  unsubscribeNews: jest.fn(async () => undefined),
}))
jest.mock('../../utils/DefaultDataContainer', () => ({ storeLastUsage: jest.fn(async () => undefined) }))

describe('AppContextProvider', () => {
  const { mocked } = jest
  const mockedBuildConfig = mocked(buildConfig)
  const previousBuildConfig = buildConfig()
  const setSettings = jest.spyOn(appSettings, 'setSettings')

  const mockBuildConfig = (featureFlags: Partial<FeatureFlagsType>) =>
    // @ts-expect-error passing only a partial of fixed region type leads to ts errors that are irrelevant for testing though
    mockedBuildConfig.mockImplementation(() => ({
      ...previousBuildConfig,
      featureFlags: { ...previousBuildConfig.featureFlags, ...featureFlags },
    }))

  const MockComponent = ({
    newRegionCode,
    newLanguageCode,
    newSettings,
  }: {
    newSettings: Partial<SettingsType>
    newRegionCode: string | null
    newLanguageCode: string
  }) => {
    const { settings, regionCode, languageCode, updateSettings, changeRegionCode, changeLanguageCode, changeApiUrl } =
      useContext(AppContext)

    return (
      <View>
        <Text>{JSON.stringify(settings)}</Text>
        {!!regionCode && <Text>{regionCode}</Text>}
        <Text>{languageCode}</Text>

        <Button onPress={() => updateSettings(newSettings)}>updateSettings</Button>
        <Button onPress={() => changeRegionCode(newRegionCode)}>changeRegionCode</Button>
        <Button onPress={() => changeLanguageCode(newLanguageCode)}>changeLanguageCode</Button>
        <Button onPress={() => changeApiUrl('https://cms-test.integreat-app.de')}>changeApiUrl</Button>
      </View>
    )
  }

  const renderAppContextProvider = ({
    newRegionCode = 'muenchen',
    newLanguageCode = 'ar',
    newSettings = defaultSettings,
  }: {
    newSettings?: Partial<SettingsType>
    newRegionCode?: string | null
    newLanguageCode?: string
  }) => {
    jest.clearAllMocks()
    return render(
      <AppContextProvider>
        <MockComponent newSettings={newSettings} newRegionCode={newRegionCode} newLanguageCode={newLanguageCode} />
      </AppContextProvider>,
    )
  }

  beforeEach(() => {
    AsyncStorage.clear()
    jest.clearAllMocks()
    mockedBuildConfig.mockImplementation(() => previousBuildConfig)
  })

  it('should initialize settings from async storage', async () => {
    const settings: SettingsType = {
      storageVersion: 2,
      contentLanguage: 'de',
      selectedCity: 'augsburg',
      introShown: true,
      errorTracking: false,
      allowPushNotifications: false,
      apiUrlOverride: 'https://webnext.integreat.app',
      externalSourcePermissions: { 'https://vimeo.com': true },
      selectedTheme: 'light',
      chat: {},
      chatHighlightPopupDismissed: false,
      visitedEventIds: { augsburg: { 1: '2023-10-02' } },
      visitedNewsIds: { augsburg: { 'local-1': '2023-10-02' } },
    }
    await appSettings.setSettings(settings)
    const { getByText } = await renderAppContextProvider({})
    await waitFor(async () => expect(getByText(JSON.stringify(settings))).toBeTruthy())
    expect(setSettings).toHaveBeenCalledTimes(0)
  })

  it('should initialize content language if not yet set', async () => {
    await appSettings.setSettings(defaultSettings)
    const { getByText } = await renderAppContextProvider({})
    await waitFor(async () => expect(getByText('en')).toBeTruthy())
    expect(await appSettings.loadSettings()).toMatchObject({ contentLanguage: 'en' })
    expect(setSettings).toHaveBeenCalledTimes(1)
  })

  it('should not update content language if already set', async () => {
    await appSettings.setSettings({ ...defaultSettings, contentLanguage: 'de' })
    const { getByText } = await renderAppContextProvider({})
    await waitFor(async () => expect(getByText('de')).toBeTruthy())
    expect(setSettings).toHaveBeenCalledTimes(0)
  })

  it('should store last usage', async () => {
    await appSettings.setSettings({ ...defaultSettings, selectedCity: 'augsburg', contentLanguage: 'de' })
    const { getByText } = await renderAppContextProvider({})
    await waitFor(async () => expect(getByText('de')).toBeTruthy())
    expect(setSettings).toHaveBeenCalledTimes(0)
    expect(defaultDataContainer.storeLastUsage).toHaveBeenCalledTimes(1)
    expect(defaultDataContainer.storeLastUsage).toHaveBeenCalledWith('augsburg')
  })

  it('should initialize fixed region', async () => {
    await appSettings.setSettings({ ...defaultSettings, contentLanguage: 'de' })
    mockBuildConfig({ fixedRegion: 'hallo' })
    const { getByText } = await renderAppContextProvider({})
    await waitFor(async () => expect(getByText('hallo')).toBeTruthy())
    expect(await appSettings.loadSettings()).toMatchObject({ selectedCity: 'hallo' })
    expect(setSettings).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledWith({
      regionCode: 'hallo',
      languageCode: 'de',
      apiUrlOverride: null,
      allowPushNotifications: true,
    })
  })

  it('should select region', async () => {
    await appSettings.setSettings({ ...defaultSettings, contentLanguage: 'de' })
    const { getByText, queryByText } = await renderAppContextProvider({ newRegionCode: 'augsburg' })
    await waitFor(async () => expect(getByText('de')).toBeTruthy())
    expect(queryByText('augsburg')).toBeFalsy()

    await fireEvent.press(getByText('changeRegionCode'))

    await waitFor(async () => expect(getByText('augsburg')).toBeTruthy())
    expect(await appSettings.loadSettings()).toMatchObject({ selectedCity: 'augsburg' })
    expect(setSettings).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledWith({
      regionCode: 'augsburg',
      languageCode: 'de',
      apiUrlOverride: null,
      allowPushNotifications: true,
    })
    expect(unsubscribeNews).not.toHaveBeenCalled()
  })

  it('should change region', async () => {
    await appSettings.setSettings({ ...defaultSettings, contentLanguage: 'de', selectedCity: 'muenchen' })
    const { getByText, queryByText } = await renderAppContextProvider({ newRegionCode: 'augsburg' })
    await waitFor(async () => expect(getByText('muenchen')).toBeTruthy())
    expect(queryByText('augsburg')).toBeFalsy()

    await fireEvent.press(getByText('changeRegionCode'))

    await waitFor(async () => expect(getByText('augsburg')).toBeTruthy())
    expect(await appSettings.loadSettings()).toMatchObject({ selectedCity: 'augsburg' })
    expect(setSettings).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledWith({
      regionCode: 'augsburg',
      languageCode: 'de',
      apiUrlOverride: null,
      allowPushNotifications: true,
    })
    expect(unsubscribeNews).toHaveBeenCalledTimes(1)
    expect(unsubscribeNews).toHaveBeenCalledWith('muenchen', 'de', null)
  })

  it('should deselect region', async () => {
    await appSettings.setSettings({ ...defaultSettings, contentLanguage: 'de', selectedCity: 'muenchen' })
    const { getByText, queryByText } = await renderAppContextProvider({ newRegionCode: null })
    await waitFor(async () => expect(getByText('muenchen')).toBeTruthy())

    await fireEvent.press(getByText('changeRegionCode'))

    await waitFor(async () => expect(queryByText('muenchen')).toBeFalsy())
    expect(await appSettings.loadSettings()).toMatchObject({ selectedCity: null })
    expect(setSettings).toHaveBeenCalledTimes(1)
    expect(subscribeNews).not.toHaveBeenCalled()
    expect(unsubscribeNews).toHaveBeenCalledTimes(1)
    expect(unsubscribeNews).toHaveBeenCalledWith('muenchen', 'de', null)
  })

  it('should change language', async () => {
    await appSettings.setSettings({ ...defaultSettings, contentLanguage: 'de', selectedCity: 'muenchen' })
    const { getByText, queryByText } = await renderAppContextProvider({ newRegionCode: 'augsburg' })
    await waitFor(async () => expect(getByText('de')).toBeTruthy())
    expect(queryByText('ar')).toBeFalsy()

    await fireEvent.press(getByText('changeLanguageCode'))

    await waitFor(async () => expect(getByText('ar')).toBeTruthy())
    expect(await appSettings.loadSettings()).toMatchObject({ contentLanguage: 'ar' })
    expect(setSettings).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledWith({
      regionCode: 'muenchen',
      languageCode: 'ar',
      apiUrlOverride: null,
      allowPushNotifications: true,
    })
    expect(unsubscribeNews).toHaveBeenCalledTimes(1)
    expect(unsubscribeNews).toHaveBeenCalledWith('muenchen', 'de', null)
  })

  it('should change api url', async () => {
    await appSettings.setSettings({ ...defaultSettings, contentLanguage: 'de', selectedCity: 'muenchen' })
    const { getByText } = await renderAppContextProvider({})
    await waitFor(async () => expect(getByText('muenchen')).toBeTruthy())

    await fireEvent.press(getByText('changeApiUrl'))

    await waitFor(async () =>
      expect(await appSettings.loadSettings()).toMatchObject({ apiUrlOverride: 'https://cms-test.integreat-app.de' }),
    )
    expect(setSettings).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledTimes(1)
    expect(subscribeNews).toHaveBeenCalledWith({
      regionCode: 'muenchen',
      languageCode: 'de',
      apiUrlOverride: 'https://cms-test.integreat-app.de',
      allowPushNotifications: true,
    })
    expect(unsubscribeNews).toHaveBeenCalledTimes(1)
    expect(unsubscribeNews).toHaveBeenCalledWith('muenchen', 'de', null)
  })

  it('should update settings', async () => {
    const oldSettings = { ...defaultSettings, contentLanguage: 'de', selectedCity: 'muenchen' }
    const expectedAfterLoad = { ...oldSettings, storageVersion: 2 }
    const newSettings = {
      ...expectedAfterLoad,
      introShown: true,
      apiUrlOverride: 'https://cms-test.integreat-app.de',
    }
    await appSettings.setSettings(oldSettings)
    const { getByText } = await renderAppContextProvider({ newSettings })
    await waitFor(async () => expect(getByText(JSON.stringify(expectedAfterLoad))).toBeTruthy())

    await fireEvent.press(getByText('updateSettings'))

    await waitFor(async () => expect(getByText(JSON.stringify(newSettings))).toBeTruthy())
    expect(await appSettings.loadSettings()).toEqual(newSettings)
    expect(setSettings).toHaveBeenCalledTimes(1)
  })
})
