import { Settings } from 'luxon'

import { JsonBescheidCheckResultType } from '../../types.ts'
import mapBescheidCheckResultJson from '../mapBescheidCheckResultJson.ts'

const jsonPage = (pageNumber: number) => ({
  page_no: pageNumber,
  original_html: `<div class="bc-page"><p data-para-id="p-${pageNumber}-0">Seite ${pageNumber}</p></div>`,
  translated_html: `<div class="bc-page"><p data-para-id="p-${pageNumber}-0">Page ${pageNumber}</p></div>`,
})

describe('mapBescheidCheckResultJson', () => {
  const json: JsonBescheidCheckResultType = {
    classification: { type: 'ablehnung-einfach', confidence: 0.9, reason: 'Rejected application' },
    extracted_data: { topic: 'Ablehnung des Asylantrags', deadline_text: 'innerhalb von zwei Wochen' },
    explanation: null,
    counseling: null,
    source_language: 'de',
    target_language: 'en',
    pages: [1, 2, 3].map(jsonPage),
  }

  it('should map the deadline date and missing extracted data', () => {
    const { actionRequired, deadline } = mapBescheidCheckResultJson(
      { ...json, extracted_data: { deadline_date: '2026-12-08' } },
      null,
    )

    expect(actionRequired).toBe(false)
    expect(deadline.date?.toISODate()).toBe('2026-12-08')
    expect(mapBescheidCheckResultJson({ ...json, extracted_data: {} }, null)).toEqual(
      expect.objectContaining({ topic: null, actionRequired: false, deadline: { date: null, text: null } }),
    )
  })

  it('should ignore an invalid deadline date', () => {
    Settings.throwOnInvalid = true

    expect(
      mapBescheidCheckResultJson({ ...json, extracted_data: { deadline_date: '08.12.2026' } }, null).deadline,
    ).toEqual({ date: null, text: null })
    Settings.throwOnInvalid = false
  })

  it('should pair the original and translated paragraphs of each page by id', () => {
    const page = {
      page_no: 2,
      original_html:
        '<div class="bc-page"><h2>Kopf</h2><p data-para-id="p-3-0">Der Antrag wird <b>abgelehnt</b>.</p>' +
        '<p data-para-id="p-3-1">Frist &amp; Klage</p><p data-para-id="p-3-2">5834721-475</p></div>',
      translated_html:
        '<div class="bc-page"><h2>Kopf</h2><p data-para-id="p-3-1"> Deadline &amp; lawsuit </p>' +
        '<p data-para-id="p-3-0">The application is <b>rejected</b>.</p></div>',
    }

    expect(mapBescheidCheckResultJson({ ...json, pages: [page] }, null).pages).toEqual([
      {
        pageNumber: 2,
        paragraphs: [
          { id: 'p-3-0', original: 'Der Antrag wird abgelehnt.', translation: 'The application is rejected.' },
          { id: 'p-3-1', original: 'Frist & Klage', translation: 'Deadline & lawsuit' },
          { id: 'p-3-2', original: '5834721-475', translation: '5834721-475' },
        ],
      },
    ])
  })

  it('should assign the pages to the files with the PDFs first', () => {
    const { pages, pagesByFile } = mapBescheidCheckResultJson(json, [
      { fileName: 'photo.jpg', pageCount: 1 },
      { fileName: 'letter.pdf', pageCount: 2 },
    ])

    expect(pagesByFile).toEqual([
      { fileName: 'letter.pdf', pages: pages.slice(0, 2) },
      { fileName: 'photo.jpg', pages: pages.slice(2) },
    ])
  })

  it('should not assign the pages to the files if the counted pages do not match', () => {
    const photo = { fileName: 'photo.jpg', pageCount: 1 }

    expect(mapBescheidCheckResultJson(json, [photo, { fileName: 'letter.pdf', pageCount: 3 }]).pagesByFile).toBeNull()
    expect(
      mapBescheidCheckResultJson(json, [photo, photo, { fileName: 'compressed.pdf', pageCount: 0 }, photo]).pagesByFile,
    ).toBeNull()
    expect(mapBescheidCheckResultJson(json, null).pagesByFile).toBeNull()
  })
})
