import { BESCHEID_ENDPOINT_URL } from '../../constants/bescheidCheck.ts'
import FetchError from '../errors/FetchError.ts'
import ResponseError from '../errors/ResponseError.ts'
import { CounselingAnswer, mapCounselingAnswerJson, mapCounselingQuestionJson } from '../mapping/mapCounselingJson.ts'
import { JsonCounselingAnswerType, JsonCounselingQuestionType } from '../types.ts'

export const COUNSELING_ENDPOINT_NAME = 'counseling'

export type CounselingRequest = {
  bescheidType: string
  targetLanguage: string
  regionCode: string
  age: number | null
  signal?: AbortSignal
}

export type CounselingResult = {
  counselingName: string
  questionLanguage: string
  answer: CounselingAnswer | null
}

const postJson = async <T>(
  url: string,
  data: Record<string, unknown>,
  signal: AbortSignal | undefined,
  headers?: Record<string, string>,
): Promise<T> => {
  const requestOptions = { method: 'POST', body: JSON.stringify(data), headers, signal }

  const throwFetchError = (error: unknown): never => {
    const innerError = error instanceof Error ? error : new Error()
    throw new FetchError({ endpointName: COUNSELING_ENDPOINT_NAME, innerError, url, requestOptions })
  }

  const response = await fetch(url, requestOptions).catch(throwFetchError)
  if (!response.ok) {
    throw new ResponseError({ endpointName: COUNSELING_ENDPOINT_NAME, response, url, requestOptions })
  }
  return response.json().catch(throwFetchError)
}

const fetchCounseling = async ({
  bescheidType,
  targetLanguage,
  regionCode,
  age,
  signal,
}: CounselingRequest): Promise<CounselingResult> => {
  const { question, questionLanguage, counselingName } = mapCounselingQuestionJson(
    await postJson<JsonCounselingQuestionType>(
      `${BESCHEID_ENDPOINT_URL}/bescheidcheck/generate_question/${targetLanguage}/`,
      { bescheid_type: bescheidType, age },
      signal,
    ),
  )

  const answer = await postJson<JsonCounselingAnswerType>(
    `${BESCHEID_ENDPOINT_URL}/chatanswers/extract_answer/`,
    { message: question, language: questionLanguage, gui_language: targetLanguage, region: regionCode },
    signal,
    { 'Content-Type': 'application/json' },
  )
    .then(mapCounselingAnswerJson)
    .catch((error: unknown) => {
      if (signal?.aborted) {
        throw error
      }
      return null
    })

  return { counselingName, questionLanguage, answer }
}

export default fetchCounseling
