import { Matcher, SelectorMatcherOptions } from '@testing-library/react'
import React from 'react'

import { createRegion } from 'shared/testing'

import { renderAllRoutes, renderWithRouterAndTheme } from '../../testing/render'
import NavigationTabs from '../NavigationTabs'

describe('NavigationTabs', () => {
  const regionModel = (
    eventsEnabled: boolean,
    placesEnabled: boolean,
    externalNewsEnabled: boolean,
    localNewsEnabled: boolean,
  ) => createRegion({ eventsEnabled, placesEnabled, localNewsEnabled, externalNewsEnabled })

  const languageCode = 'de'

  type GetByTextType = (text: Matcher, options?: SelectorMatcherOptions) => HTMLElement
  const expectNavigationTab = (getByText: GetByTextType, shouldExist: boolean, text: string) => {
    if (shouldExist) {
      expect(getByText(text, { exact: false })).toBeTruthy()
    } else {
      expect(() => getByText(text, { exact: false })).toThrow(text)
    }
  }

  const expectNavigationTabs = (
    getByText: GetByTextType,
    categories: boolean,
    events: boolean,
    places: boolean,
    news: boolean,
  ) => {
    expectNavigationTab(getByText, categories, 'categories:title')
    expectNavigationTab(getByText, events, 'events:title')
    expectNavigationTab(getByText, places, 'places:title')
    expectNavigationTab(getByText, news, 'news:title')
  }

  it('should be empty if all other header items are disabled', () => {
    const { getByText } = renderWithRouterAndTheme(
      <NavigationTabs languageCode={languageCode} regionModel={regionModel(false, false, false, false)} />,
    )
    expectNavigationTabs(getByText, false, false, false, false)
  })

  it('should show categories if events are enabled', () => {
    const { getByText } = renderWithRouterAndTheme(
      <NavigationTabs languageCode={languageCode} regionModel={regionModel(true, false, false, false)} />,
    )
    expectNavigationTabs(getByText, true, true, false, false)
  })

  it('should show categories if news are enabled', () => {
    const { getByText } = renderWithRouterAndTheme(
      <NavigationTabs languageCode={languageCode} regionModel={regionModel(false, false, false, true)} />,
    )
    expectNavigationTabs(getByText, true, false, false, true)
  })

  it('should show categories, news, events, places', () => {
    const { getByText } = renderWithRouterAndTheme(
      <NavigationTabs languageCode={languageCode} regionModel={regionModel(true, true, true, true)} />,
    )
    expectNavigationTabs(getByText, true, true, true, true)
  })

  it('should highlight local information tab', () => {
    const { getByRole } = renderAllRoutes('/augsburg/de', {
      RegionContentElement: (
        <NavigationTabs languageCode={languageCode} regionModel={regionModel(true, true, true, true)} />
      ),
    })
    expect(getByRole('tab', { selected: true })).toHaveTextContent('categories:title')
  })

  it('should highlight local information tab for nested categories', () => {
    const { getByRole } = renderAllRoutes('/augsburg/de/willkommen/hallo', {
      RegionContentElement: (
        <NavigationTabs languageCode={languageCode} regionModel={regionModel(true, true, true, true)} />
      ),
    })
    expect(getByRole('tab', { selected: true })).toHaveTextContent('categories:title')
  })

  it('should highlight news tab', () => {
    const { getByRole } = renderAllRoutes('/augsburg/de/news/local', {
      RegionContentElement: (
        <NavigationTabs languageCode={languageCode} regionModel={regionModel(true, true, true, true)} />
      ),
    })
    expect(getByRole('tab', { selected: true })).toHaveTextContent('news:title')
  })

  it('should highlight events tab', () => {
    const { getByRole } = renderAllRoutes('/augsburg/de/events', {
      RegionContentElement: (
        <NavigationTabs languageCode={languageCode} regionModel={regionModel(true, true, true, true)} />
      ),
    })
    expect(getByRole('tab', { selected: true })).toHaveTextContent('events:title')
  })

  it('should highlight places tab', () => {
    const { getByRole } = renderAllRoutes('/augsburg/de/places', {
      RegionContentElement: (
        <NavigationTabs languageCode={languageCode} regionModel={regionModel(true, true, true, true)} />
      ),
    })
    expect(getByRole('tab', { selected: true })).toHaveTextContent('places:title')
  })

  it('should not highlight any tab for other route', () => {
    const { queryByRole } = renderAllRoutes('/augsburg/de/search', {
      RegionContentElement: (
        <NavigationTabs languageCode={languageCode} regionModel={regionModel(true, true, true, true)} />
      ),
    })
    expect(queryByRole('tab', { selected: true })).toBeNull()
  })
})
