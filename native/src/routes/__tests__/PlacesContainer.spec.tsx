import { fireEvent, waitFor } from '@testing-library/react-native'
import React from 'react'

import { PLACES_ROUTE, PlacesRouteType } from 'shared'
import { createPlace, createRegion } from 'shared/testing'

import useHeader from '../../hooks/useHeader'
import useLoadRegionContent from '../../hooks/useLoadRegionContent'
import { UseLocalHistoryReturn } from '../../hooks/useLocalStackHistory'
import TestingAppContext from '../../testing/TestingAppContext'
import createNavigationPropMock from '../../testing/createNavigationPropMock'
import renderWithTheme from '../../testing/render'
import PlacesContainer from '../PlacesContainer'

jest.mock('@react-native-community/netinfo')
jest.mock('../../utils/FetcherModule')
jest.mock('../../hooks/useLoadRegionContent')
jest.mock('../../hooks/useHeader')
jest.mock('../../hooks/useSetRouteTitle')
jest.mock('../../hooks/useNavigate', () => () => ({ navigateTo: jest.fn() }))
jest.mock('@react-navigation/native')
jest.mock('../../utils/url', () => ({
  __esModule: true,
  default: jest.fn(() => 'https://example.com'),
}))
jest.mock('../Places', () => {
  const { Text, Button } = require('react-native')
  return ({ localHistory }: { localHistory: UseLocalHistoryReturn<{ slug?: string }> }) => (
    <>
      <Text>{`slug:${localHistory.current.slug ?? 'none'}`}</Text>
      <Button title='select-place' onPress={() => localHistory.push({ slug: 'selected-place' })} />
    </>
  )
})

const places = [
  createPlace({
    id: 1,
    path: '/augsburg/de/places/test',
    availableLanguages: { en: '/augsburg/en/places/test-translated' },
  }),
  createPlace({ id: 2 }),
]
const region = createRegion({ placesEnabled: true })
const { languages } = region

const data = {
  places,
  region,
  languages,
  regions: [region],
  language: languages[0]!,
  categories: {},
  events: [],
  news: [],
}

describe('PlacesContainer', () => {
  const { mocked } = jest
  const navigation = createNavigationPropMock<PlacesRouteType>()
  let tabPressListener: (() => void) | null = null
  let goBackListener: (() => void) | null = null

  beforeEach(() => {
    jest.clearAllMocks()
    tabPressListener = null
    goBackListener = null

    mocked(navigation.getParent).mockReturnValue({
      addListener: jest.fn((event: string, callback: () => void) => {
        if (event === 'tabPress') {
          tabPressListener = callback
        }
        return jest.fn()
      }),
    })

    mocked(useHeader).mockImplementation(({ goBack }) => {
      goBackListener = goBack ?? null
    })

    mocked(useLoadRegionContent).mockReturnValue({
      data,
      loading: false,
      error: null,
      refresh: jest.fn(),
    } as never)
  })

  const createRoute = (
    params: { slug?: string; multiPlace?: number; placeCategoryId?: number; zoom?: number; title?: string } = {},
  ) => ({
    key: 'route-key',
    name: PLACES_ROUTE,
    params: { slug: undefined, multiPlace: undefined, placeCategoryId: undefined, zoom: undefined, ...params },
  })

  const renderContainer = (
    params: { slug?: string; multiPlace?: number; placeCategoryId?: number; zoom?: number; title?: string } = {},
    contextProps: { languageCode?: string } = {},
  ) =>
    renderWithTheme(
      <TestingAppContext {...contextProps}>
        <PlacesContainer route={createRoute(params)} navigation={navigation} />
      </TestingAppContext>,
      false,
    )

  it('should render place list when data is available', async () => {
    const { getByText } = await renderContainer()
    expect(getByText('slug:none')).toBeTruthy()
  })

  it('should not render place list while loading', async () => {
    mocked(useLoadRegionContent).mockReturnValue({ data: null, loading: true, error: null, refresh: jest.fn() })

    const { queryByText } = await renderContainer()
    expect(queryByText(/slug:/)).toBeFalsy()
  })

  it('should initialize local history with slug from route params', async () => {
    const { getByText } = await renderContainer({ slug: 'test' })
    expect(getByText('slug:test')).toBeTruthy()
  })

  it('should reset local history to place list when focused tab is pressed', async () => {
    mocked(navigation.isFocused).mockReturnValue(true)
    const { getByText } = await renderContainer({ slug: 'test' })

    expect(getByText('slug:test')).toBeTruthy()

    tabPressListener?.()

    await waitFor(() => expect(getByText('slug:none')).toBeTruthy())
  })

  it('should not reset local history when unfocused tab is pressed', async () => {
    mocked(navigation.isFocused).mockReturnValue(false)
    const { getByText } = await renderContainer({ slug: 'test' })

    expect(getByText('slug:test')).toBeTruthy()

    tabPressListener?.()

    await waitFor(() => expect(getByText('slug:test')).toBeTruthy())
  })

  it('should pop local history without calling navigation.goBack when viewing a place', async () => {
    const { getByText } = await renderContainer()

    expect(getByText('slug:none')).toBeTruthy()

    await fireEvent.press(getByText('select-place'))

    expect(getByText('slug:selected-place')).toBeTruthy()

    goBackListener?.()

    await waitFor(() => expect(getByText('slug:none')).toBeTruthy())
    expect(navigation.goBack).not.toHaveBeenCalled()
  })

  it('should call navigation.goBack when at the place list root', async () => {
    await renderContainer()

    goBackListener?.()

    expect(navigation.goBack).toHaveBeenCalledTimes(1)
  })

  it('should keep the selected place when the route params are recreated with a new title', async () => {
    const { getByText, rerender } = await renderContainer()

    await fireEvent.press(getByText('select-place'))
    expect(getByText('slug:selected-place')).toBeTruthy()

    // useSetRouteTitle calls navigation.setParams, which makes react-navigation pass a new params object
    await rerender(
      <TestingAppContext>
        <PlacesContainer route={createRoute({ title: 'Place title' })} navigation={navigation} />
      </TestingAppContext>,
    )

    expect(getByText('slug:selected-place')).toBeTruthy()
  })

  it('should reset the local history when the route params change', async () => {
    const { getByText, rerender } = await renderContainer({ title: 'Place list title' })

    await fireEvent.press(getByText('select-place'))
    expect(getByText('slug:selected-place')).toBeTruthy()

    await rerender(
      <TestingAppContext>
        <PlacesContainer route={createRoute({ slug: 'linked-place' })} navigation={navigation} />
      </TestingAppContext>,
    )

    expect(getByText('slug:linked-place')).toBeTruthy()
  })

  it('should update slug in local history when language changes', async () => {
    // The content of the new language is not loaded yet
    mocked(useLoadRegionContent).mockImplementation(
      params =>
        (params.languageCode === 'de'
          ? { data, loading: false, error: null, refresh: jest.fn() }
          : { data: null, loading: true, error: null, refresh: jest.fn() }) as never,
    )
    const fixedRoute = createRoute({ slug: 'test' })
    const { getByText, rerender } = await renderWithTheme(
      <TestingAppContext languageCode='de'>
        <PlacesContainer route={fixedRoute} navigation={navigation} />
      </TestingAppContext>,
      false,
    )

    expect(getByText('slug:test')).toBeTruthy()

    await rerender(
      <TestingAppContext languageCode='en'>
        <PlacesContainer route={fixedRoute} navigation={navigation} />
      </TestingAppContext>,
    )

    // The content of the new language finished loading
    mocked(useLoadRegionContent).mockReturnValue({ data, loading: false, error: null, refresh: jest.fn() } as never)
    await rerender(
      <TestingAppContext languageCode='en'>
        <PlacesContainer route={fixedRoute} navigation={navigation} />
      </TestingAppContext>,
    )

    expect(getByText('slug:test-translated')).toBeTruthy()
  })
})
