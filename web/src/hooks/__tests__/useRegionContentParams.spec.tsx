import { RenderResult } from '@testing-library/react'
import React, { ReactElement } from 'react'

import {
  CATEGORIES_ROUTE,
  IMPRINT_ROUTE,
  EVENTS_ROUTE,
  NEWS_ROUTE,
  PLACES_ROUTE,
  SEARCH_ROUTE,
  REGIONS_ROUTE,
  MAIN_IMPRINT_ROUTE,
  OPEN_SOURCE_ROUTE,
  EXTERNAL_SOURCES_ROUTE,
  SUGGEST_TO_REGION_ROUTE,
  BESCHEID_CHECK_ROUTE,
  NOT_FOUND_ROUTE,
} from 'shared'

import { RoutePatterns } from '../../routes'
import { renderAllRoutes, renderRoute as renderRouteWithPattern } from '../../testing/render'
import useRegionContentParams, { useRouteParams } from '../useRegionContentParams'

describe('useRegionContentParams', () => {
  const RegionContentMockComponent = (): ReactElement => {
    const { route, languageCode, regionCode } = useRegionContentParams()
    return (
      <div>
        <div>{route}</div>
        <div>{languageCode}</div>
        <div>{regionCode}</div>
      </div>
    )
  }

  const renderRoute = (path: string): RenderResult =>
    renderAllRoutes(path, {
      RegionContentElement: <RegionContentMockComponent />,
    })

  it('should correctly get language and region code from path', () => {
    const { getByText } = renderRoute('/augsburg/de/willkommen/hallo')
    expect(getByText('de')).toBeDefined()
    expect(getByText('augsburg')).toBeDefined()
  })

  it.each`
    path                               | route
    ${'/augsburg/de'}                  | ${CATEGORIES_ROUTE}
    ${'/augsburg/de/willkommen/hallo'} | ${CATEGORIES_ROUTE}
    ${'/augsburg/de/events'}           | ${EVENTS_ROUTE}
    ${'/augsburg/de/places'}           | ${PLACES_ROUTE}
    ${'/augsburg/de/imprint'}          | ${IMPRINT_ROUTE}
    ${'/augsburg/de/search'}           | ${SEARCH_ROUTE}
    ${'/augsburg/de/news'}             | ${NEWS_ROUTE}
    ${'/augsburg/de/news/local'}       | ${NEWS_ROUTE}
    ${'/augsburg/de/news/tu-news'}     | ${NEWS_ROUTE}
  `('should return correct route $route', ({ path, route }) => {
    const { getByText } = renderRoute(path)
    expect(getByText(route)).toBeDefined()
  })
})

describe('useRouteParams', () => {
  const RouteParamsMockComponent = (): ReactElement => {
    const { route, languageCode, regionCode } = useRouteParams()
    return <div>{`route: ${route}, language: ${languageCode}, region: ${regionCode ?? 'none'}`}</div>
  }

  it('should return the region content route if a region is set', () => {
    const { getByText } = renderAllRoutes('/augsburg/de/events', {
      RegionContentElement: <RouteParamsMockComponent />,
    })
    expect(getByText(`route: ${EVENTS_ROUTE}, language: de, region: augsburg`)).toBeDefined()
  })

  it.each([
    REGIONS_ROUTE,
    MAIN_IMPRINT_ROUTE,
    OPEN_SOURCE_ROUTE,
    EXTERNAL_SOURCES_ROUTE,
    SUGGEST_TO_REGION_ROUTE,
    BESCHEID_CHECK_ROUTE,
    NOT_FOUND_ROUTE,
  ] as const)('should return %s as route outside of region content', route => {
    const { getByText } = renderRouteWithPattern(<RouteParamsMockComponent />, {
      pathname: `/${route}/de`,
      routePattern: RoutePatterns[route],
    })
    expect(getByText(`route: ${route}, language: de, region: none`)).toBeDefined()
  })
})
