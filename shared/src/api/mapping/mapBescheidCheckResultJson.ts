import { Parser } from 'htmlparser2'
import { DateTime } from 'luxon'

import { isPdf } from '../../utils/bescheidCheckUtils.ts'
import { parseDate } from '../../utils/date.ts'
import { JsonBescheidCheckPageType, JsonBescheidCheckResultType } from '../types.ts'

export type BescheidCheckPageType = {
  pageNumber: number
  paragraphs: { id: string; original: string; translation: string }[]
}

export type BescheidCheckFilePagesType = {
  fileName: string
  pages: BescheidCheckPageType[]
}

type FilePageCount = {
  fileName: string
  pageCount: number
}

export type BescheidCheckResultType = {
  classification: { type: string; confidence: number; reason: string }
  topic: string | null
  actionRequired: boolean
  deadline: { date: DateTime | null; text: string | null }
  explanation: { title: string; content: string; url: string } | null
  counseling: { question: string; counselingName: string; region: string } | null
  sourceLanguage: string
  targetLanguage: string
  pages: BescheidCheckPageType[]
  pagesByFile: BescheidCheckFilePagesType[] | null
}

const groupPagesByFile = (
  filePageCounts: FilePageCount[],
  pages: BescheidCheckPageType[],
): BescheidCheckFilePagesType[] | null => {
  // The backend processes all PDFs before the images and doesn't return which file a page belongs to
  const processingOrder = [
    ...filePageCounts.filter(({ fileName }) => isPdf(fileName)),
    ...filePageCounts.filter(({ fileName }) => !isPdf(fileName)),
  ]
  const countedPages = processingOrder.reduce((sum, { pageCount }) => sum + pageCount, 0)
  if (countedPages !== pages.length || processingOrder.some(({ pageCount }) => pageCount === 0)) {
    return null
  }
  let end = 0
  return processingOrder.map(({ fileName, pageCount }) => {
    end += pageCount
    return { fileName, pages: pages.slice(end - pageCount, end) }
  })
}

const parseParagraphs = (html: string): Map<string, string> => {
  const paragraphs = new Map<string, string>()
  let paragraphId: string | null = null
  const parser = new Parser({
    onopentag: (name, attributes) => {
      if (name === 'p') {
        paragraphId = attributes['data-para-id'] ?? null
      }
    },
    ontext: text => {
      if (paragraphId) {
        paragraphs.set(paragraphId, `${paragraphs.get(paragraphId) ?? ''}${text}`)
      }
    },
    onclosetag: name => {
      if (name === 'p') {
        paragraphId = null
      }
    },
  })
  parser.write(html)
  parser.end()
  return paragraphs
}

const mapPage = ({
  page_no: pageNumber,
  original_html: originalHtml,
  translated_html: translatedHtml,
}: JsonBescheidCheckPageType): BescheidCheckPageType => {
  const translations = parseParagraphs(translatedHtml)
  return {
    pageNumber,
    paragraphs: Array.from(parseParagraphs(originalHtml), ([id, original]) => ({
      id,
      original: original.trim(),
      translation: (translations.get(id) ?? original).trim(),
    })),
  }
}

const mapBescheidCheckResultJson = (
  {
    classification,
    extracted_data: extractedData,
    explanation,
    counseling,
    source_language: sourceLanguage,
    target_language: targetLanguage,
    pages: jsonPages,
  }: JsonBescheidCheckResultType,
  filePageCounts: FilePageCount[] | null,
): BescheidCheckResultType => {
  const pages = jsonPages.map(mapPage)
  return {
    classification,
    topic: extractedData.topic ?? null,
    actionRequired: !!extractedData.required_action,
    deadline: { date: parseDate(extractedData.deadline_date) ?? null, text: extractedData.deadline_text ?? null },
    explanation,
    counseling: counseling && {
      question: counseling.question,
      counselingName: counseling.counseling_name,
      region: counseling.region,
    },
    sourceLanguage,
    targetLanguage,
    pages,
    pagesByFile: filePageCounts && groupPagesByFile(filePageCounts, pages),
  }
}

export default mapBescheidCheckResultJson
