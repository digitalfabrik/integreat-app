import { act, renderHook } from '@testing-library/react'

import { CATEGORIES_ROUTE } from '../../../../routes/index.ts'
import createFeedbackEndpoint, { ParamsType } from '../../createFeedbackEndpoint.ts'
import useSendFeedback from '../useSendFeedback.ts'

const mockRequest = jest.fn()
jest.mock('../../createFeedbackEndpoint.ts', () => ({
  __esModule: true,
  default: jest.fn(() => ({ request: mockRequest })),
}))

describe('useSendFeedback', () => {
  const captureError = jest.fn()
  const baseUrl = 'https://cms-test.integreat-app.de'
  const params: ParamsType = {
    routeName: CATEGORIES_ROUTE,
    region: 'augsburg',
    language: 'de',
    comment: 'comment',
    contactMail: '',
    rating: null,
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should send feedback to the passed base url', async () => {
    const { result } = renderHook(() => useSendFeedback(baseUrl, captureError))
    expect(result.current.sendingStatus).toBe('idle')

    let successful: boolean | undefined
    await act(async () => {
      successful = await result.current.sendFeedback(params)
    })

    expect(successful).toBe(true)
    expect(result.current.sendingStatus).toBe('successful')
    expect(createFeedbackEndpoint).toHaveBeenCalledWith(baseUrl)
    expect(mockRequest).toHaveBeenCalledWith(params)
    expect(captureError).not.toHaveBeenCalled()
  })

  it('should resolve the base url if a function is passed', async () => {
    const { result } = renderHook(() => useSendFeedback(async () => baseUrl, captureError))

    await act(async () => {
      await result.current.sendFeedback(params)
    })

    expect(createFeedbackEndpoint).toHaveBeenCalledWith(baseUrl)
    expect(result.current.sendingStatus).toBe('successful')
  })

  it('should capture the error and set the status to failed', async () => {
    const error = new Error('failed')
    mockRequest.mockRejectedValueOnce(error)
    const { result } = renderHook(() => useSendFeedback(baseUrl, captureError))

    let successful: boolean | undefined
    await act(async () => {
      successful = await result.current.sendFeedback(params)
    })

    expect(successful).toBe(false)
    expect(result.current.sendingStatus).toBe('failed')
    expect(captureError).toHaveBeenCalledWith(error)
  })
})
