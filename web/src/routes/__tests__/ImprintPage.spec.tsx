import React from 'react'

import { IMPRINT_ROUTE, pathnameFromRouteInformation } from 'shared'
import { createDocument, createRegion } from 'shared/testing'

import { mockUseQueryFromEndpointOnceWithData } from '../../testing/mockUseQueryFromEndpoint'
import { renderRoute } from '../../testing/render'
import ImprintPage from '../ImprintPage'
import { RoutePatterns } from '../index'

jest.mock('../../hooks/useQueryFromEndpoint')

describe('ImprintPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const imprint = createDocument({
    title: 'Feedback, Kontakt und mögliches Engagement',
    content: 'this is a test content',
  })

  const region = createRegion()
  const languageCode = 'en'

  const pathname = pathnameFromRouteInformation({
    route: IMPRINT_ROUTE,
    regionCode: region.code,
    languageCode,
  })
  const routePattern = `/:regionCode/:languageCode/${RoutePatterns[IMPRINT_ROUTE]}`

  const renderImprintPage = () => {
    mockUseQueryFromEndpointOnceWithData(imprint)
    return renderRoute(
      <ImprintPage region={region} languageCode={languageCode} regionCode={region.code} pathname={pathname} />,
      { pathname, routePattern },
    )
  }

  it('should render page with title and content', () => {
    const { getByText } = renderImprintPage()

    expect(getByText(imprint.title)).toBeTruthy()
    expect(getByText(imprint.content)).toBeTruthy()
  })
})
