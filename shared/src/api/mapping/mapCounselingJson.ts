import { JsonCounselingAnswerType, JsonCounselingDetailType, JsonCounselingQuestionType } from '../types.ts'

export type CounselingQuestion = {
  question: string
  questionLanguage: string
  counselingName: string
}

export type CounselingSource = {
  url: string
  title: string | null
}

export type CounselingAnswer = {
  answer: string
  answerFound: boolean
  sources: CounselingSource[]
}

export const mapCounselingQuestionJson = (json: JsonCounselingQuestionType): CounselingQuestion => ({
  question: json.question,
  questionLanguage: json.question_language,
  counselingName: json.counseling_name,
})

const mapSources = (details: JsonCounselingDetailType[]): CounselingSource[] => {
  const sources = new Map<string, CounselingSource>()
  details.forEach(({ source, title }) => {
    if (source && !sources.has(source)) {
      sources.set(source, { url: source, title: title ?? null })
    }
  })
  return [...sources.values()]
}

export const mapCounselingAnswerJson = (json: JsonCounselingAnswerType): CounselingAnswer => {
  if (json.status === 'error') {
    throw new Error(`extract_answer failed: ${json.message ?? 'unknown error'}`)
  }
  const answer = json.answer ?? ''
  return {
    answer,
    answerFound: (json.automatic_answers ?? true) && answer.trim().length > 0,
    sources: mapSources(json.details ?? []),
  }
}
