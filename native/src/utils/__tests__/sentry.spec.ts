import * as Sentry from '@sentry/react-native'

import { FetchError, NotFoundError, ResponseError } from 'shared/api'

import buildConfig from '../../constants/buildConfig'
import { initSentry, log, captureError } from '../sentry'

beforeEach(() => {
  jest.clearAllMocks()
})

const { mocked } = jest
const mockedBuildConfig = mocked(buildConfig)
const mockBuildConfig = (sentry: boolean, developerFriendly = false) => {
  const previous = buildConfig()
  mockedBuildConfig.mockImplementation(() => ({
    ...previous,
    featureFlags: { ...previous.featureFlags, sentry, developerFriendly },
  }))
}

describe('initSentry', () => {
  it('should not call init if disabled in build config', () => {
    mockBuildConfig(false)
    initSentry()
    expect(Sentry.init).not.toHaveBeenCalled()
  })

  it('should call init if enabled in build config', () => {
    mockBuildConfig(true)
    initSentry()
    expect(Sentry.init).toHaveBeenCalledTimes(1)
  })

  it('should disable session tracking', () => {
    mockBuildConfig(true)
    initSentry()
    expect(Sentry.init).toHaveBeenCalledTimes(1)
    expect(Sentry.init).toHaveBeenCalledWith(expect.objectContaining({ enableAutoSessionTracking: false }))
  })

  it('should set a random user', () => {
    mockBuildConfig(true)
    initSentry()
    expect(Sentry.setUser).toHaveBeenCalledWith({ id: expect.any(String) })
  })

  it('should use a new user and device id for each event', async () => {
    mockBuildConfig(true)
    initSentry()
    const { beforeSend } = mocked(Sentry.init).mock.calls[0]![0]!
    const event = { type: undefined }
    const firstEvent = await beforeSend?.(event, {})
    const secondEvent = await beforeSend?.(event, {})
    expect(firstEvent?.user?.id).not.toBe(secondEvent?.user?.id)
    expect(firstEvent?.contexts?.device?.id).not.toBe(secondEvent?.contexts?.device?.id)
    expect(firstEvent?.contexts?.app?.device_app_hash).not.toBe(secondEvent?.contexts?.app?.device_app_hash)
  })
})

describe('captureError', () => {
  it('should not report to sentry if disabled in build config', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation()
    mockBuildConfig(false, true)
    const error = new Error('my error')
    captureError(error)
    expect(Sentry.captureException).not.toHaveBeenCalled()
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith(error)
    spy.mockRestore()
  })

  it('should not report fetch and not found errors to sentry', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation()
    mockBuildConfig(true, false)
    const error = new FetchError({
      endpointName: 'my endpoint',
      innerError: new Error(),
      url: 'https://example.com',
      requestOptions: { method: 'GET' },
    })
    captureError(error)
    expect(Sentry.captureException).not.toHaveBeenCalled()
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()

    mockBuildConfig(true)
    const notFoundError = new NotFoundError({ type: 'category', id: 'id', region: 'region', language: 'language' })
    captureError(notFoundError)
    expect(Sentry.captureException).not.toHaveBeenCalled()
  })

  it('should not report rate limited errors to sentry', () => {
    mockBuildConfig(true)
    const error = new ResponseError({
      endpointName: 'chat',
      response: { status: 429 } as Response,
      url: 'https://example.com',
      requestOptions: { method: 'GET' },
    })
    captureError(error)
    expect(Sentry.captureException).not.toHaveBeenCalled()
  })

  it('should report to sentry if enabled in build config', () => {
    mockBuildConfig(true)
    const error = new Error('my error')
    captureError(error, { data: 'extra' })
    expect(Sentry.captureException).toHaveBeenCalledTimes(1)
    expect(Sentry.captureException).toHaveBeenCalledWith(error, { data: 'extra' })
  })
})

describe('log', () => {
  it('should not report to sentry if disabled in build config', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation()
    mockBuildConfig(false, true)
    log('test log', { level: 'warning' })
    expect(Sentry.addBreadcrumb).not.toHaveBeenCalled()
    expect(warnSpy).toHaveBeenCalledTimes(1)
    expect(warnSpy).toHaveBeenCalledWith('test log')
    warnSpy.mockRestore()

    const debugSpy = jest.spyOn(console, 'debug').mockImplementation()
    log('debug test log')
    expect(Sentry.addBreadcrumb).not.toHaveBeenCalled()
    expect(debugSpy).toHaveBeenCalledTimes(1)
    expect(debugSpy).toHaveBeenCalledWith('debug test log')
    debugSpy.mockRestore()
  })

  it('should report to sentry if enabled in build config', () => {
    mockBuildConfig(true, false)
    const errorSpy = jest.spyOn(console, 'error').mockImplementation()
    log('test error log', { level: 'error', data: 'extra' })
    expect(Sentry.addBreadcrumb).toHaveBeenCalledTimes(1)
    expect(Sentry.addBreadcrumb).toHaveBeenCalledWith(
      {
        message: 'test error log',
        level: 'error',
      },
      { data: 'extra' },
    )
    expect(errorSpy).not.toHaveBeenCalled()
    errorSpy.mockRestore()

    log('test warn log', { level: 'warning' })
    expect(Sentry.addBreadcrumb).toHaveBeenCalledTimes(2)
    expect(Sentry.addBreadcrumb).toHaveBeenCalledWith(
      {
        message: 'test warn log',
        level: 'warning',
      },
      undefined,
    )

    log('test log', { level: 'log' })
    expect(Sentry.addBreadcrumb).toHaveBeenCalledTimes(3)
    expect(Sentry.addBreadcrumb).toHaveBeenCalledWith(
      {
        message: 'test log',
        level: 'log',
      },
      undefined,
    )

    log('test debug log')
    expect(Sentry.addBreadcrumb).toHaveBeenCalledTimes(4)
    expect(Sentry.addBreadcrumb).toHaveBeenCalledWith(
      {
        message: 'test debug log',
        level: 'debug',
      },
      undefined,
    )
  })
})
