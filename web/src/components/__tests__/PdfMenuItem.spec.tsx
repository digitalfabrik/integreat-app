import MenuList from '@mui/material/MenuList'
import React, { ReactElement } from 'react'

import { createCategory, createRootCategory } from 'shared/testing'

import { cmsApiBaseUrl } from '../../constants/urls'
import { renderWithRouterAndTheme } from '../../testing/render'
import PdfMenuItem from '../PdfMenuItem'

// MenuItem requires a MenuList/Menu ancestor, as it has in the app via HeaderMenu
const renderInMenu = (ui: ReactElement) => renderWithRouterAndTheme(<MenuList>{ui}</MenuList>)

const rootCategory = createRootCategory()
const childCategory = createCategory({ parentPath: rootCategory.path })

describe('PdfMenuItem', () => {
  it('should use the correct PDF URL for a root category', () => {
    const regionCode = 'augsburg'
    const languageCode = 'de'
    const { getByText } = renderInMenu(
      <PdfMenuItem category={rootCategory} regionCode={regionCode} languageCode={languageCode} />,
    )
    const pdfUrlLink = getByText('categories:pdf.create').closest('a')

    expect(pdfUrlLink?.href).toBe(`${cmsApiBaseUrl}/${regionCode}/${languageCode}/wp-json/ig-mpdf/v1/pdf`)
  })

  it('should use the correct PDF URL for a non-root category', () => {
    const regionCode = 'augsburg'
    const languageCode = 'de'
    const { getByText } = renderInMenu(
      <PdfMenuItem category={childCategory} regionCode={regionCode} languageCode={languageCode} />,
    )
    const pdfUrlLink = getByText('categories:pdf.create').closest('a')

    expect(pdfUrlLink?.href).toBe(
      `${cmsApiBaseUrl}/${regionCode}/${languageCode}/wp-json/ig-mpdf/v1/pdf?url=${encodeURIComponent(
        childCategory.path,
      )}`,
    )
  })
})
