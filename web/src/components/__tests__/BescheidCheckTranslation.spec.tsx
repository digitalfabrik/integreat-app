import { fireEvent } from '@testing-library/react'
import React from 'react'

import { BescheidCheckFilePagesType, BescheidCheckPageType } from 'shared/api'

import { renderWithTheme } from '../../testing/render'
import BescheidCheckTranslation from '../BescheidCheckTranslation'

describe('BescheidCheckTranslation', () => {
  const pages: BescheidCheckPageType[] = [
    {
      pageNumber: 1,
      paragraphs: [
        { id: 'p-1-0', original: 'Bundesamt für Migration', translation: 'Federal Office for Migration' },
        { id: 'p-1-1', original: 'Der Antrag wird abgelehnt.', translation: 'The application is rejected.' },
      ],
    },
    {
      pageNumber: 2,
      paragraphs: [{ id: 'p-2-0', original: 'Rechtsbehelfsbelehrung', translation: 'Information on legal remedies' }],
    },
  ]

  const renderTranslation = (
    translationPages: BescheidCheckPageType[],
    pagesByFile: BescheidCheckFilePagesType[] | null = null,
  ) =>
    renderWithTheme(
      <BescheidCheckTranslation
        pages={translationPages}
        pagesByFile={pagesByFile}
        sourceLanguage='de'
        targetLanguage='en'
      />,
    )

  it('should show the original and translated paragraphs side by side', () => {
    const { getByRole, getByText, queryByRole } = renderTranslation(pages.slice(0, 1))

    expect(getByText('bescheidCheck:translation.title')).toBeTruthy()
    expect(getByText('bescheidCheck:translation.aiTranslated')).toBeTruthy()
    expect(getByRole('columnheader', { name: 'bescheidCheck:translation.original German' })).toBeTruthy()
    expect(getByRole('columnheader', { name: 'bescheidCheck:translation.translation English' })).toBeTruthy()
    expect(getByRole('row', { name: 'Bundesamt für Migration Federal Office for Migration' })).toBeTruthy()
    expect(getByRole('row', { name: 'Der Antrag wird abgelehnt. The application is rejected.' })).toBeTruthy()
    expect(queryByRole('tablist')).toBeNull()
  })

  it('should switch between the files and show all pages of a file', () => {
    const { getByRole, queryByRole } = renderTranslation(pages, [
      { fileName: 'letter.pdf', pages },
      { fileName: 'envelope.jpg', pages: [{ pageNumber: 3, paragraphs: [] }] },
    ])

    expect(getByRole('tab', { name: 'letter.pdf', selected: true })).toBeTruthy()
    expect(getByRole('rowheader', { name: 'bescheidCheck:translation.page 1' })).toBeTruthy()
    expect(getByRole('rowheader', { name: 'bescheidCheck:translation.page 2' })).toBeTruthy()
    expect(getByRole('cell', { name: 'Federal Office for Migration' })).toBeTruthy()
    expect(getByRole('cell', { name: 'Information on legal remedies' })).toBeTruthy()

    fireEvent.click(getByRole('tab', { name: 'envelope.jpg' }))

    expect(getByRole('tabpanel', { name: 'envelope.jpg' })).toBeTruthy()
    expect(queryByRole('rowheader')).toBeNull()
    expect(queryByRole('cell', { name: 'Federal Office for Migration' })).toBeNull()
  })

  it('should not show tabs for a single file', () => {
    const { getByText, queryByRole } = renderTranslation(pages, [{ fileName: 'letter.pdf', pages }])

    expect(queryByRole('tablist')).toBeNull()
    expect(getByText('Federal Office for Migration')).toBeTruthy()
    expect(getByText('Information on legal remedies')).toBeTruthy()
  })

  it('should switch between the pages', () => {
    const { getByRole, queryByRole } = renderTranslation(pages)

    expect(getByRole('tab', { name: 'bescheidCheck:translation.page 1', selected: true })).toBeTruthy()
    expect(getByRole('cell', { name: 'Federal Office for Migration' })).toBeTruthy()
    expect(queryByRole('cell', { name: 'Information on legal remedies' })).toBeNull()

    fireEvent.click(getByRole('tab', { name: 'bescheidCheck:translation.page 2' }))

    expect(getByRole('tab', { name: 'bescheidCheck:translation.page 2', selected: true })).toBeTruthy()
    expect(getByRole('tabpanel', { name: 'bescheidCheck:translation.page 2' })).toBeTruthy()
    expect(getByRole('cell', { name: 'Information on legal remedies' })).toBeTruthy()
    expect(queryByRole('cell', { name: 'Federal Office for Migration' })).toBeNull()
  })

  it('should only show the original if it is not translated', () => {
    const { getByRole, queryByRole } = renderWithTheme(
      <BescheidCheckTranslation pages={pages.slice(0, 1)} pagesByFile={null} sourceLanguage='de' targetLanguage='de' />,
    )

    expect(getByRole('columnheader', { name: 'bescheidCheck:translation.original German' })).toBeTruthy()
    expect(queryByRole('columnheader', { name: 'bescheidCheck:translation.translation German' })).toBeNull()
    expect(getByRole('cell', { name: 'Bundesamt für Migration' })).toBeTruthy()
    expect(queryByRole('cell', { name: 'Federal Office for Migration' })).toBeNull()
  })

  it('should not render anything without pages', () => {
    const { queryByText } = renderTranslation([])

    expect(queryByText('bescheidCheck:translation.title')).toBeNull()
  })
})
