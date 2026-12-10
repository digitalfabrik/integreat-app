import { ANALYSIS_STAGES, BESCHEID_ENDPOINT_URL } from '../../constants/bescheidCheck.ts'
import { countPages } from '../../utils/bescheidCheckUtils.ts'
import FetchError from '../errors/FetchError.ts'
import ResponseError from '../errors/ResponseError.ts'
import mapBescheidCheckResultJson, { BescheidCheckResultType } from '../mapping/mapBescheidCheckResultJson.ts'
import readServerEvents from '../readServerEvents.ts'
import { JsonBescheidCheckErrorType, JsonBescheidCheckResultType, JsonBescheidCheckStageType } from '../types.ts'

export const ANALYZE_BESCHEID_ENDPOINT_NAME = 'analyzeBescheid'

const ANALYSIS_TIMEOUT = 300_000

export class BescheidCheckAnalysisError extends Error {}

type BescheidCheckStage = (typeof ANALYSIS_STAGES)[keyof typeof ANALYSIS_STAGES]

// Returns a signal that aborts as soon as the passed signal aborts or the timeout is reached.
// Not using AbortSignal.any since it doesn't exist before iOS 17.4 and would throw there.
const withTimeout = (signal: AbortSignal | undefined, timeout: number): AbortSignal => {
  const controller = new AbortController()
  const abort = () => controller.abort()
  AbortSignal.timeout(timeout).addEventListener('abort', abort, { signal: controller.signal })
  signal?.addEventListener('abort', abort, { signal: controller.signal })
  return controller.signal
}

type AnalyzeBescheidParams = {
  languageCode: string
  regionCode: string
  files: File[]
  onStage: (stage: BescheidCheckStage) => void
  signal?: AbortSignal
}

const analyzeBescheid = async ({
  languageCode,
  regionCode,
  files,
  onStage,
  signal,
}: AnalyzeBescheidParams): Promise<BescheidCheckResultType> => {
  const url = `${BESCHEID_ENDPOINT_URL}/bescheidcheck/analyze/${languageCode}/`
  const body = new FormData()
  // The backend rejects files with the same name, e.g. image.jpg for every photo of the iOS camera
  files.forEach((file, index) => body.append('files', file, `${index + 1}-${file.name}`))
  body.append('region', regionCode)
  const requestOptions = { method: 'POST', body, signal: withTimeout(signal, ANALYSIS_TIMEOUT) }

  const throwFetchError = (error: unknown): never => {
    const innerError = error instanceof Error ? error : new Error()
    throw new FetchError({ endpointName: ANALYZE_BESCHEID_ENDPOINT_NAME, innerError, url, requestOptions })
  }

  const response = await fetch(url, requestOptions).catch(throwFetchError)
  if (!response.ok || !response.body) {
    throw new ResponseError({ endpointName: ANALYZE_BESCHEID_ENDPOINT_NAME, response, url, requestOptions })
  }
  const lastEvent = await readServerEvents(response.body, ({ event, data }) => {
    if (event === 'stage') {
      const { stage }: JsonBescheidCheckStageType = JSON.parse(data)
      onStage(ANALYSIS_STAGES[stage])
    }
  }).catch(throwFetchError)

  if (lastEvent?.event === 'result') {
    const result: JsonBescheidCheckResultType = JSON.parse(lastEvent.data)
    const filePageCounts = await Promise.all(
      files.map(async file => ({ fileName: file.name, pageCount: await countPages(file) })),
    ).catch(() => null)
    return mapBescheidCheckResultJson(result, filePageCounts)
  }
  if (lastEvent?.event === 'error') {
    const { reason }: JsonBescheidCheckErrorType = JSON.parse(lastEvent.data)
    throw new BescheidCheckAnalysisError(reason)
  }
  throw new BescheidCheckAnalysisError('The analysis ended without a result')
}

export default analyzeBescheid
