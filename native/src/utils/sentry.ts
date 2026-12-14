/* eslint-disable no-console */
import * as Sentry from '@sentry/react-native'

import { uuid } from 'shared'
import { ErrorCodes, FetchError, fromError, NotFoundError } from 'shared/api'

import buildConfig from '../constants/buildConfig'

const sentryEnabled = (): boolean => buildConfig().featureFlags.sentry
const developerFriendly = (): boolean => buildConfig().featureFlags.developerFriendly

export const initSentry = (): void => {
  if (!sentryEnabled()) {
    // Native crashes do not get reported when the app is not a release build. Therefore we can disable sentry when
    // we recognize a dev build. This also adds consistency with the reporting of JS crashes.
    // This way we only report JS crashes exactly when native crashes get reported.
    return
  }

  Sentry.init({
    dsn: 'https://3dfd3051678042b2b04cb5a6c2d869a4@sentry.tuerantuer.org/2',
    // Session tracking allows tracking users across app usages
    enableAutoSessionTracking: false,
    // Already started in MainApplication.kt and AppDelegate.swift, restarting it here would drop their beforeSend
    autoInitializeNativeSdk: false,
    beforeSend: event => ({
      ...event,
      user: { id: uuid() },
      contexts: {
        ...event.contexts,
        device: { ...event.contexts?.device, id: uuid() },
        app: { ...event.contexts?.app, device_app_hash: uuid() },
      },
    }),
  })
  // beforeSend doesn't run for native crashes, so without this they would all share the device's installation id
  Sentry.setUser({ id: uuid() })
}

export const log = (
  message: string,
  {
    level = 'debug',
    data,
  }: {
    level?: Sentry.SeverityLevel
    data?: unknown
  } = { level: 'debug' },
): void => {
  if (sentryEnabled()) {
    Sentry.addBreadcrumb({ message, level }, data === undefined ? undefined : { data })
  }
  if (developerFriendly()) {
    const params = [message, data].filter(Boolean)
    switch (level) {
      case 'fatal':
      case 'error':
        console.error(...params)
        break
      case 'warning':
        console.warn(...params)
        break
      case 'log':
        console.log(...params)
        break
      case 'info':
        console.info(...params)
        break
      case 'debug':
        console.debug(...params)
        break
    }
  }
}

// https://github.com/digitalfabrik/integreat-app/issues/1759
const storeLastUpdate = 'cannot store last update for unused region'
// https://github.com/digitalfabrik/integreat-app/issues/3112
const noTtsEngineInstalled = 'No TTS engine installed'
const expectedErrors = [storeLastUpdate, noTtsEngineInstalled]

export const captureError = (error: unknown, { data }: { data?: unknown } = {}): void => {
  const isNotFoundError = error instanceof NotFoundError
  const isNoInternetError = error instanceof FetchError
  const isExpectedError = error instanceof Error && expectedErrors.some(message => error.message.includes(message))
  const isRateLimitedError = fromError(error) === ErrorCodes.RateLimited
  const ignoreError = isNotFoundError || isNoInternetError || isExpectedError || isRateLimitedError

  if (ignoreError) {
    return
  }

  if (sentryEnabled()) {
    Sentry.captureException(error, data === undefined ? undefined : { data })
  }
  if (developerFriendly()) {
    console.error(...[error, data].filter(Boolean))
  }
}
