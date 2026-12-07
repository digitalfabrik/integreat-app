/**
 * @jest-environment node
 */
import { Settings } from 'luxon'

import { BESCHEID_ENDPOINT_URL } from '../../../constants/bescheidCheck.ts'
import FetchError from '../../errors/FetchError.ts'
import ResponseError from '../../errors/ResponseError.ts'
import analyzeBescheid, { BescheidCheckAnalysisError } from '../analyzeBescheid.ts'

const event = (name: string, data: object) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`

const mockResponse = (chunks: string[], status = 200) => {
  const encoder = new TextEncoder()
  const body = new ReadableStream({
    start: controller => {
      chunks.forEach(chunk => controller.enqueue(encoder.encode(chunk)))
      controller.close()
    },
  })
  jest.mocked(fetch).mockResolvedValueOnce(new Response(body, { status }))
}

describe('analyzeBescheid', () => {
  const file = new File(['content'], 'page1.pdf')
  const onStage = jest.fn()
  const params = { languageCode: 'ar', regionCode: 'muenchen', files: [file], onStage }
  const result = {
    status: 'success',
    classification: { type: 'ablehnung-einfach', confidence: 0.9, reason: 'Rejected application' },
    extracted_data: {
      topic: 'Ablehnung des Asylantrags',
      required_action: 'Klage beim Verwaltungsgericht erheben',
      deadline_detected: true,
      deadline_date: null,
      deadline_text: 'innerhalb von zwei Wochen nach Zustellung',
      risk_level: 'high',
    },
    explanation: { title: 'Ablehnung', content: '<p>Explanation</p>', url: 'https://example.com/ablehnung' },
    counseling: {
      question: 'Where can I find General migration counseling?',
      question_language: 'en',
      counseling_name: 'General migration counseling',
      bescheid_type: 'ablehnung-einfach',
      region: 'muenchen',
    },
    pages: [{ page_no: 1, original_html: '<p>Bescheid</p>', translated_html: '<p>Decision</p>', paragraphs: [] }],
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should post the files, report the stages and return the result', async () => {
    mockResponse([
      event('stage', { stage: 'ocr', index: 1, status: 'started' }),
      event('stage', { stage: 'translate', index: 2, status: 'started' }),
      event('stage', { stage: 'classify', index: 3, status: 'started' }),
      event('stage', { stage: 'extraction', index: 4, status: 'started' }),
      event('result', result),
    ])

    expect(await analyzeBescheid(params)).toEqual({
      classification: { type: 'ablehnung-einfach', confidence: 0.9, reason: 'Rejected application' },
      topic: 'Ablehnung des Asylantrags',
      actionRequired: true,
      deadline: { date: null, text: 'innerhalb von zwei Wochen nach Zustellung' },
      explanation: { title: 'Ablehnung', content: '<p>Explanation</p>', url: 'https://example.com/ablehnung' },
      counseling: {
        question: 'Where can I find General migration counseling?',
        counselingName: 'General migration counseling',
        region: 'muenchen',
      },
      pages: [{ pageNumber: 1, originalHtml: '<p>Bescheid</p>', translatedHtml: '<p>Decision</p>' }],
    })

    const formData = new FormData()
    formData.append('files', file)
    formData.append('region', 'muenchen')
    expect(fetch).toHaveBeenCalledWith(`${BESCHEID_ENDPOINT_URL}/bescheidcheck/analyze/ar/`, {
      method: 'POST',
      body: formData,
      signal: expect.any(AbortSignal),
    })
    expect(onStage.mock.calls).toEqual([['scanning'], ['translating'], ['evaluating'], ['preparing']])
  })

  it('should map the deadline date and missing extracted data', async () => {
    mockResponse([event('result', { ...result, extracted_data: { deadline_date: '2026-12-08' } })])
    const { actionRequired, deadline } = await analyzeBescheid(params)

    expect(actionRequired).toBe(false)
    expect(deadline.date?.toISODate()).toBe('2026-12-08')

    mockResponse([event('result', { ...result, extracted_data: {} })])

    expect(await analyzeBescheid(params)).toEqual(
      expect.objectContaining({ topic: null, actionRequired: false, deadline: { date: null, text: null } }),
    )
  })

  it('should ignore an invalid deadline date', async () => {
    Settings.throwOnInvalid = true
    mockResponse([event('result', { ...result, extracted_data: { deadline_date: '08.12.2026' } })])

    expect((await analyzeBescheid(params)).deadline).toEqual({ date: null, text: null })
    Settings.throwOnInvalid = false
  })

  it('should abort the request if the passed signal is aborted', async () => {
    const controller = new AbortController()
    mockResponse([event('result', result)])

    await analyzeBescheid({ ...params, signal: controller.signal })
    controller.abort()

    expect(jest.mocked(fetch).mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
  })

  it('should send files with the same name under different names', async () => {
    const append = jest.spyOn(FormData.prototype, 'append')
    const photos = [new File(['photo 1'], 'image.jpg'), new File(['photo 2'], 'image.jpg')]
    mockResponse([event('result', result)])

    await analyzeBescheid({ ...params, files: photos })

    expect(append).toHaveBeenCalledWith('files', photos[0], '1-image.jpg')
    expect(append).toHaveBeenCalledWith('files', photos[1], '2-image.jpg')
    append.mockRestore()
  })

  it('should throw if the backend reports an error', async () => {
    mockResponse([event('stage', { stage: 'ocr' }), event('error', { stage: 'ocr', reason: 'OCR failed' })])

    await expect(analyzeBescheid(params)).rejects.toThrow('OCR failed')
  })

  it('should throw if the analysis ends without a result', async () => {
    mockResponse([event('stage', { stage: 'ocr' })])

    await expect(analyzeBescheid(params)).rejects.toThrow(BescheidCheckAnalysisError)
  })

  it('should throw a fetch error if the connection drops while reading', async () => {
    const body = new ReadableStream({ start: controller => controller.error(new TypeError('network error')) })
    jest.mocked(fetch).mockResolvedValueOnce(new Response(body))

    await expect(analyzeBescheid(params)).rejects.toThrow(FetchError)
  })

  it('should throw a response error if the request is rejected', async () => {
    mockResponse([JSON.stringify({ status: 'error', reason: 'Unknown region. Please pick a valid region.' })], 404)

    await expect(analyzeBescheid(params)).rejects.toThrow(ResponseError)
  })

  it('should throw a fetch error if the request fails', async () => {
    jest.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'))

    await expect(analyzeBescheid(params)).rejects.toThrow(FetchError)
  })
})
