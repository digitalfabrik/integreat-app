import { act, renderHook, waitFor } from '@testing-library/react'

import { CounselingResult, fetchCounseling } from 'shared/api'

import { CounselingProfile } from '../../components/BescheidCheckCounselingProfile'
import { captureError } from '../../utils/sentry'
import useCounseling from '../useCounseling'

jest.mock('shared/api', () => ({ fetchCounseling: jest.fn() }))
jest.mock('../../utils/sentry', () => ({ captureError: jest.fn() }))

const mockFetchCounseling = jest.mocked(fetchCounseling)

const counselingResult: CounselingResult = {
  counselingName: 'Allgemeine Migrationsberatung',
  questionLanguage: 'de',
  answer: { answer: '<p>Caritas Musterstadt</p>', answerFound: true, sources: [] },
}

const deferred = <T>(): { promise: Promise<T>; resolve: (value: T) => void } => {
  let resolve: (value: T) => void = () => undefined
  const promise = new Promise<T>(res => {
    resolve = res
  })
  return { promise, resolve }
}

describe('useCounseling', () => {
  const bescheidType = 'vorliegen-abschiebungsverbote'

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should fetch counseling for the saved profile', async () => {
    const response = deferred<CounselingResult>()
    mockFetchCounseling.mockReturnValueOnce(response.promise)

    const { result } = renderHook(() =>
      useCounseling(bescheidType, 'ar', {
        regionCode: 'musterstadt',
        age: 'from18To25',
        residenceStatus: 'residenceTitle',
      }),
    )

    expect(result.current?.status).not.toBe('done')
    expect(mockFetchCounseling).toHaveBeenCalledWith({
      bescheidType,
      targetLanguage: 'ar',
      regionCode: 'musterstadt',
      age: 21,
      signal: expect.any(AbortSignal),
    })

    await act(async () => response.resolve(counselingResult))

    expect(result.current).toEqual({ status: 'done', result: counselingResult })
  })

  it('should report an error that can be retried', async () => {
    mockFetchCounseling.mockRejectedValueOnce(new Error('Network error')).mockResolvedValueOnce(counselingResult)

    const { result } = renderHook(() => useCounseling(bescheidType, 'de', { regionCode: 'musterstadt' }))

    await waitFor(() => expect(result.current).toEqual({ status: 'error', retry: expect.any(Function) }))
    expect(captureError).toHaveBeenCalledTimes(1)

    act(() => (result.current as { retry: () => void }).retry())

    await waitFor(() => expect(result.current).toEqual({ status: 'done', result: counselingResult }))
    expect(mockFetchCounseling).toHaveBeenCalledTimes(2)
  })

  it('should refetch when the profile changes and ignore the outdated response', async () => {
    const oldResponse = deferred<CounselingResult>()
    const newResponse = deferred<CounselingResult>()
    mockFetchCounseling.mockReturnValueOnce(oldResponse.promise).mockReturnValueOnce(newResponse.promise)
    const newResult = { ...counselingResult, counselingName: 'Flüchtlingsberatung' }

    const { result, rerender } = renderHook(
      ({ profile }: { profile: CounselingProfile }) => useCounseling(bescheidType, 'de', profile),
      { initialProps: { profile: { regionCode: 'musterstadt' } } },
    )
    rerender({ profile: { regionCode: 'beispielstadt' } })

    expect(mockFetchCounseling).toHaveBeenLastCalledWith(expect.objectContaining({ regionCode: 'beispielstadt' }))

    await act(async () => newResponse.resolve(newResult))
    expect(result.current).toEqual({ status: 'done', result: newResult })

    // The response for the old region arrives late and must not replace the new one
    await act(async () => oldResponse.resolve(counselingResult))
    expect(result.current).toEqual({ status: 'done', result: newResult })
  })
})
