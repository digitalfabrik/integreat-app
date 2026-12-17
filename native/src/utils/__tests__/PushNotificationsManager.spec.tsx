import notifee, { AndroidImportance } from '@notifee/react-native'
import {
  getInitialNotification,
  onMessage,
  onNotificationOpenedApp,
  RemoteMessage,
  subscribeToTopic,
  unsubscribeFromTopic,
} from '@react-native-firebase/messaging'
import { waitFor } from '@testing-library/react-native'
import React from 'react'
import { requestNotifications } from 'react-native-permissions'

import TestingAppContext from '../../testing/TestingAppContext'
import render from '../../testing/render'
import * as PushNotificationsManager from '../PushNotificationsManager'
import { usePushNotificationListener } from '../PushNotificationsManager'

jest.mock('@notifee/react-native', () => ({
  AndroidImportance: { HIGH: 4 },
  getInitialNotification: jest.fn(),
  createChannel: jest.fn(() => 'channel-1234'),
  displayNotification: jest.fn(),
}))

describe('PushNotificationsManager', () => {
  beforeEach(jest.clearAllMocks)

  const { mocked } = jest
  const updateSettings = jest.fn()

  describe('requestPushNotificationPermission', () => {
    it('should request permissions and return false and disable push notifications in settings if not granted', async () => {
      mocked(requestNotifications).mockImplementationOnce(async () => ({ status: 'blocked', settings: {} }))

      expect(await PushNotificationsManager.requestPushNotificationPermission(updateSettings)).toBeFalsy()
      expect(updateSettings).toHaveBeenCalledTimes(1)
      expect(updateSettings).toHaveBeenCalledWith({ allowPushNotifications: false })
    })

    it('should request permissions and return true if granted', async () => {
      mocked(requestNotifications).mockImplementationOnce(async () => ({ status: 'granted', settings: {} }))

      expect(await PushNotificationsManager.requestPushNotificationPermission(updateSettings)).toBeTruthy()
      expect(updateSettings).not.toHaveBeenCalled()
    })
  })

  describe('unsubscribeNews', () => {
    it('should call unsubscribeFromTopic', async () => {
      const mockUnsubscribeFromTopic = jest.fn()
      mocked(unsubscribeFromTopic).mockImplementation(mockUnsubscribeFromTopic)

      await PushNotificationsManager.unsubscribeNews('augsburg', 'de', null)
      expect(mockUnsubscribeFromTopic).toHaveBeenCalledWith('messaging', 'augsburg-de-news')
      expect(mockUnsubscribeFromTopic).toHaveBeenCalledTimes(1)
    })

    it('should call unsubscribeFromTopic with test topic if test cms is used', async () => {
      const mockUnsubscribeFromTopic = jest.fn()
      mocked(unsubscribeFromTopic).mockImplementation(mockUnsubscribeFromTopic)

      await PushNotificationsManager.unsubscribeNews('augsburg', 'de', 'https://cms-test.integreat-app.de')
      expect(mockUnsubscribeFromTopic).toHaveBeenCalledWith('messaging', 'augsburg-de-news-test')
      expect(mockUnsubscribeFromTopic).toHaveBeenCalledTimes(1)
    })
  })

  describe('subscribeNews', () => {
    it('should return and do nothing if it is disabled in settings', async () => {
      const mockSubscribeToTopic = jest.fn()
      mocked(subscribeToTopic).mockImplementation(mockSubscribeToTopic)

      await PushNotificationsManager.subscribeNews({
        regionCode: 'augsburg',
        languageCode: 'de',
        apiUrlOverride: null,
        allowPushNotifications: false,
      })
      expect(mockSubscribeToTopic).not.toHaveBeenCalled()
    })

    it('should call subscribeToTopic', async () => {
      const mockSubscribeToTopic = jest.fn()
      mocked(subscribeToTopic).mockImplementation(mockSubscribeToTopic)

      await PushNotificationsManager.subscribeNews({
        regionCode: 'augsburg',
        languageCode: 'de',
        apiUrlOverride: null,
        allowPushNotifications: true,
      })
      expect(mockSubscribeToTopic).toHaveBeenCalledWith('messaging', 'augsburg-de-news')
      expect(mockSubscribeToTopic).toHaveBeenCalledTimes(1)
    })

    it('should call subscribeToTopic with test topic if test cms is used', async () => {
      const mockSubscribeToTopic = jest.fn()
      mocked(subscribeToTopic).mockImplementation(mockSubscribeToTopic)

      await PushNotificationsManager.subscribeNews({
        regionCode: 'augsburg',
        languageCode: 'de',
        apiUrlOverride: 'https://cms-test.integreat-app.de',
        allowPushNotifications: true,
      })
      expect(mockSubscribeToTopic).toHaveBeenCalledWith('messaging', 'augsburg-de-news-test')
      expect(mockSubscribeToTopic).toHaveBeenCalledTimes(1)
    })

    it('should call subscribeToTopic even if push notifications are disabled but skipSettingsCheck is true', async () => {
      const mockSubscribeToTopic = jest.fn()
      mocked(subscribeToTopic).mockImplementation(mockSubscribeToTopic)

      await PushNotificationsManager.subscribeNews({
        regionCode: 'augsburg',
        languageCode: 'de',
        apiUrlOverride: null,
        allowPushNotifications: false,
        skipSettingsCheck: true,
      })
      expect(mockSubscribeToTopic).toHaveBeenCalledWith('messaging', 'augsburg-de-news')
      expect(mockSubscribeToTopic).toHaveBeenCalledTimes(1)
    })
  })

  describe('usePushNotificationListener', () => {
    const navigate = jest.fn()
    const MockComponent = () => {
      usePushNotificationListener(navigate)
      return null
    }
    const renderMockComponent = () =>
      render(
        <TestingAppContext>
          <MockComponent />
        </TestingAppContext>,
      )

    const message: RemoteMessage = {
      notification: { title: 'Test PN', body: 'Test Body' },
      data: {
        city_code: 'augsburg',
        language_code: 'de',
        news_id: '123',
        group: 'news',
        url: '',
      },
      fcmOptions: {},
    }

    it('should display a notification if the app is in the foreground', async () => {
      mocked(onMessage).mockImplementation((_, listener) => {
        listener(message)
        return jest.fn()
      })
      await renderMockComponent()
      await waitFor(() =>
        expect(notifee.displayNotification).toHaveBeenCalledWith({
          title: 'Test PN',
          body: 'Test Body',
          data: {
            city_code: 'augsburg',
            language_code: 'de',
            news_id: '123',
            group: 'news',
            url: '',
          },
          android: {
            channelId: 'channel-1234',
            color: '#FBDA16',
            importance: AndroidImportance.HIGH,
            smallIcon: 'notification_icon_integreat',
          },
        }),
      )
    })

    it('should open news if notification pressed in quit state', async () => {
      mocked(getInitialNotification).mockImplementation(async () => message)
      await renderMockComponent()
      await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1), { timeout: 1100 })
      expect(navigate).toHaveBeenCalledWith({
        regionCode: 'augsburg',
        languageCode: 'de',
        id: 'local-123',
        route: 'news',
      })
    })

    it('should open news if notification pressed in background state', async () => {
      mocked(onNotificationOpenedApp).mockImplementation((_, listener) => listener(message))
      await renderMockComponent()
      await waitFor(() => expect(navigate).toHaveBeenCalledTimes(2), { timeout: 1100 })
      expect(navigate).toHaveBeenCalledWith({
        regionCode: 'augsburg',
        languageCode: 'de',
        id: 'local-123',
        route: 'news',
      })
    })

    it('should unsubscribe from onMessage when unmounted to prevent duplicate notifications on remount', async () => {
      const mockUnsubscribe = jest.fn()
      mocked(onMessage).mockReturnValue(mockUnsubscribe)

      const { unmount } = await renderMockComponent()
      await waitFor(() => expect(onMessage).toHaveBeenCalledTimes(1))

      await unmount()

      expect(mockUnsubscribe).toHaveBeenCalledTimes(1)
    })
  })
})
