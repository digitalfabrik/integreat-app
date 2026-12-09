import { fireEvent } from '@testing-library/react'
import { DateTime } from 'luxon'
import React from 'react'

import { MAX_DAYS_NEW, NEWS_ROUTE, pathnameFromRouteInformation } from 'shared'
import { AMAL_NEWS_SOURCE, LOCAL_NEWS_SOURCE, NewsSource, TU_NEWS_SOURCE } from 'shared/api'
import { createLanguage, createNews, createRegion } from 'shared/testing'

import { NEWS_VISITED_IDS_STORAGE_KEY } from '../../hooks/useLocalStorage'
import {
  mockUseQueryFromEndpointWithData,
  mockUseQueryFromEndpointWithError,
} from '../../testing/mockUseQueryFromEndpoint'
import { renderRoute } from '../../testing/render'
import NewsDetailPage from '../NewsDetailPage'
import { NEWS_DETAIL_ROUTE, RoutePatterns } from '../index'

jest.mock('../../hooks/useQueryFromEndpoint')
jest.mock('../../hooks/useTtsPlayer', () => jest.fn())

describe('NewsDetailPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const languageCode = 'de'
  const newsId = 'local-217'
  const arabicName = 'اَللُّغَةُ اَلْعَرَبِيَّة'
  const region = createRegion({
    languages: [
      createLanguage({ code: 'en', name: 'English' }),
      createLanguage({ code: 'de', name: 'Deutsch' }),
      createLanguage({ code: 'ar', name: arabicName }),
    ],
  })

  const buildNews = (source: NewsSource, publishedAt = DateTime.fromISO('2023-01-01T00:00:00.000Z')) =>
    createNews({
      id: newsId,
      title: 'News title',
      content: '<p>News body https://example.com</p>',
      source,
      lastUpdate: DateTime.fromISO('2023-03-20T17:50:00.000Z'),
      publishedAt,
      availableLanguages: { de: newsId, en: 'local-42' },
      externalUrl: 'https://external.example.com',
    })

  const pathname = pathnameFromRouteInformation({
    route: NEWS_ROUTE,
    regionCode: region.code,
    languageCode,
    id: newsId,
  })
  const routePattern = `/:regionCode/:languageCode/${RoutePatterns[NEWS_DETAIL_ROUTE]}`

  const renderDetail = () =>
    renderRoute(
      <NewsDetailPage region={region} pathname={pathname} regionCode={region.code} languageCode={languageCode} />,
      { pathname, routePattern },
    )

  const externalLinks = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('a')).filter(a => a.href === 'https://external.example.com/')

  const localNewsSourceLink = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('a')).filter(a => a.href === 'https://example.com/')

  it('should render title and content for local news without external logo link', () => {
    mockUseQueryFromEndpointWithData(buildNews(LOCAL_NEWS_SOURCE))
    const { getAllByText, getByText, container } = renderDetail()

    expect(getAllByText('News title').length).toBeGreaterThan(0)
    expect(getByText('News body')).toBeTruthy()
    expect(externalLinks(container)).toHaveLength(0)
  })

  it('should render the tuNews logo linking to the external url', () => {
    mockUseQueryFromEndpointWithData(buildNews(TU_NEWS_SOURCE))
    const { container } = renderDetail()

    expect(externalLinks(container)).toHaveLength(1)
  })

  it('should render the amalNews logo linking to the external url', () => {
    mockUseQueryFromEndpointWithData(buildNews(AMAL_NEWS_SOURCE))
    const { container } = renderDetail()

    expect(externalLinks(container)).toHaveLength(1)
  })

  it('should render a skeleton page while news is loading', () => {
    mockUseQueryFromEndpointWithData(undefined)
    const { container } = renderDetail()
    expect(container.querySelectorAll('.MuiSkeleton-root').length).toBeGreaterThan(0)
  })

  it('should render failure switcher on error', () => {
    mockUseQueryFromEndpointWithError('something went wrong')
    const { getByText } = renderDetail()
    expect(getByText('error:unknownError')).toBeTruthy()
  })

  it('should render nothing when region is missing', () => {
    mockUseQueryFromEndpointWithData(buildNews(LOCAL_NEWS_SOURCE))
    const { container } = renderRoute(
      <NewsDetailPage region={null} pathname={pathname} regionCode={region.code} languageCode={languageCode} />,
      { pathname, routePattern },
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('should link only to languages with available translations', () => {
    mockUseQueryFromEndpointWithData(buildNews(LOCAL_NEWS_SOURCE))
    const { getAllByText, getByRole } = renderDetail()
    fireEvent.click(getByRole('button', { name: 'languages:change' }))

    expect(getAllByText('English')[0]?.closest('a')).toHaveAttribute(
      'href',
      `/${region.code}/en/${NEWS_ROUTE}/local-42`,
    )
    expect(getAllByText(arabicName)[0]?.closest('a')).toBeNull()
  })

  it('should not link to other languages while news is loading', () => {
    mockUseQueryFromEndpointWithData(undefined)
    const { getAllByText, getByRole } = renderDetail()
    fireEvent.click(getByRole('button', { name: 'languages:change' }))

    expect(getAllByText('English')[0]?.closest('a')).toBeNull()
    expect(getAllByText(arabicName)[0]?.closest('a')).toBeNull()
  })

  it('should replace bare urls as link in local news detail', () => {
    mockUseQueryFromEndpointWithData(buildNews(LOCAL_NEWS_SOURCE))
    const { container } = renderDetail()

    expect(localNewsSourceLink(container)).toHaveLength(1)
  })

  describe('new chip', () => {
    const newNews = buildNews(LOCAL_NEWS_SOURCE, DateTime.now().minus({ days: MAX_DAYS_NEW - 1 }))
    const getStoredVisitedIds = () => JSON.parse(localStorage.getItem(NEWS_VISITED_IDS_STORAGE_KEY) ?? '{}')

    beforeEach(() => {
      localStorage.clear()
    })

    it('should show chip for new news on first visit and mark it as visited', () => {
      mockUseQueryFromEndpointWithData(newNews)
      const { getByText } = renderDetail()

      expect(getByText('common:state.new')).toBeTruthy()
      expect(getStoredVisitedIds()).toEqual({ [region.code]: { [newsId]: DateTime.now().toISODate() } })
    })

    it('should not show chip for new news which was already visited', () => {
      localStorage.setItem(
        NEWS_VISITED_IDS_STORAGE_KEY,
        JSON.stringify({ [region.code]: { [newsId]: DateTime.now().toISODate() } }),
      )
      mockUseQueryFromEndpointWithData(newNews)
      const { queryByText } = renderDetail()

      expect(queryByText('common:state.new')).toBeFalsy()
    })
  })
})
