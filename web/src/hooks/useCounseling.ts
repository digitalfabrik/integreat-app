import { useEffect, useState } from 'react'

import { CounselingResult, fetchCounseling } from 'shared/api'

import { CounselingProfile } from '../components/BescheidCheckCounselingProfile'
import { captureError } from '../utils/sentry'

// The backend expects an age in years and only uses it to choose youth or adult counseling.
const TYPICAL_AGE_BY_GROUP: Record<NonNullable<CounselingProfile['age']>, number> = {
  under18: 17,
  from18To25: 21,
  from26: 30,
}

export type CounselingState = { status: 'error'; retry: () => void } | { status: 'done'; result: CounselingResult }

const useCounseling = (
  bescheidType: string,
  targetLanguage: string,
  profile: CounselingProfile,
): CounselingState | null => {
  const { regionCode } = profile
  // The residence status isn't used by the backend, so it's not part of the request.
  const age = profile.age ? TYPICAL_AGE_BY_GROUP[profile.age] : null
  const [attempt, setAttempt] = useState(0)
  const [response, setResponse] = useState<{ key: string; result: CounselingResult | null } | null>(null)
  // A new profile or a retry gives a new key and starts a new request.
  const requestKey = JSON.stringify([bescheidType, targetLanguage, regionCode, age, attempt])

  useEffect(() => {
    if (!regionCode) {
      return undefined
    }
    const controller = new AbortController()
    fetchCounseling({ bescheidType, targetLanguage, regionCode, age, signal: controller.signal })
      .then(result => {
        if (!controller.signal.aborted) {
          setResponse({ key: requestKey, result })
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          captureError(error)
          setResponse({ key: requestKey, result: null })
        }
      })
    // The requests take several seconds: aborting keeps an outdated answer from replacing the one for a newer profile.
    return () => controller.abort()
  }, [bescheidType, targetLanguage, regionCode, age, requestKey])

  if (!regionCode || response?.key !== requestKey) {
    return null
  }

  if (!response.result) {
    return { status: 'error', retry: () => setAttempt(previous => previous + 1) }
  }
  return { status: 'done', result: response.result }
}

export default useCounseling
