import { fireEvent, waitFor } from '@testing-library/react'
import React from 'react'

import { pathnameFromRouteInformation, SEARCH_ROUTE } from 'shared'
import { ExtendedDocumentModel } from 'shared/api'
import { createCategory, createEvent, createPlace, createRegion } from 'shared/testing'

import useLoadSearchDocuments from '../../hooks/useLoadSearchDocuments'
import { SEARCH_HISTORY_STORAGE_KEY } from '../../hooks/useLocalStorage'
import { renderRoute } from '../../testing/render'
import SearchPage from '../SearchPage'
import { RoutePatterns } from '../index'

jest.mock('stylis')

jest.mock('shared', () => ({
  ...jest.requireActual('shared'),
  useDebounce: (value: string) => value,
  useSearch: ({ userLanguageDocuments, query }: { userLanguageDocuments: ExtendedDocumentModel[]; query: string }) => ({
    data: query === 'no results, please' ? [] : userLanguageDocuments,
    error: null,
    loading: false,
  }),
}))

jest.mock('../../hooks/useLoadSearchDocuments')

describe('SearchPage', () => {
  const { mocked } = jest
  const regionModel = createRegion()
  const regionCode = 'augsburg'
  const languageCode = 'en'

  const categoryModels = [1, 2, 3].map(id => createCategory({ id, parentPath: `/${regionCode}/${languageCode}` }))
  const category1 = categoryModels[0]!

  const eventModels = [createEvent()]
  const event0 = eventModels[0]!

  const placeModels = [1, 2, 3].map(id => createPlace({ id }))
  const place0 = placeModels[0]!

  const searchDocuments = [...categoryModels, ...eventModels, ...placeModels]

  const hookReturn = {
    data: searchDocuments,
    loading: false,
    error: null,
  }

  beforeEach(() => {
    localStorage.clear()
    mocked(useLoadSearchDocuments).mockImplementation(() => hookReturn)
  })

  const pathname = pathnameFromRouteInformation({
    route: SEARCH_ROUTE,
    regionCode: regionModel.code,
    languageCode,
  })
  const routePattern = `/:regionCode/:languageCode/${RoutePatterns[SEARCH_ROUTE]}`

  const searchPage = (
    <SearchPage region={regionModel} pathname={pathname} regionCode={regionModel.code} languageCode={languageCode} />
  )

  const renderSearch = ({ query }: { query?: string } = {}) =>
    renderRoute(searchPage, { routePattern, pathname, searchParams: query })

  it('should not display results if no query entered', () => {
    const { queryByText, getByPlaceholderText, getAllByText } = renderSearch()

    expect(queryByText(category1.title)).toBeNull()
    expect(queryByText(event0.title)).toBeNull()
    expect(queryByText(place0.title)).toBeNull()

    fireEvent.change(getByPlaceholderText('search:searchContent'), {
      target: {
        value: 'all results, please',
      },
    })

    expect(getAllByText(category1.title)).toBeTruthy()
    expect(getAllByText(event0.title)).toBeTruthy()
    expect(getAllByText(place0.title)).toBeTruthy()
  })

  it('should display nothing found for search', () => {
    const { getByPlaceholderText, getByText } = renderSearch()

    fireEvent.change(getByPlaceholderText('search:searchContent'), {
      target: {
        value: 'no results, please',
      },
    })

    expect(getByText('feedback:search.noResultsInUserAndSourceLanguage')).toBeTruthy()
  })

  describe('url query', () => {
    it('should set state from url', () => {
      const query = '?query=SearchForThis'

      const { getByPlaceholderText } = renderSearch({ query })

      expect((getByPlaceholderText('search:searchContent') as HTMLInputElement).value).toBe('SearchForThis')
    })
  })

  it('should set url when state changes', async () => {
    const { getByPlaceholderText, router } = renderRoute(searchPage, { pathname, routePattern })

    fireEvent.change(getByPlaceholderText('search:searchContent'), {
      target: {
        value: 'ChangeToThis',
      },
    })

    await waitFor(() => expect(router.state.location.search).toMatch(/\?query=ChangeToThis/))
  })

  it('should go back to previous url when using back navigation', async () => {
    const { getByPlaceholderText, router } = renderRoute(searchPage, {
      pathname: '/search',
      routePattern: '/search',
      previousRoutes: [{ pathname: '/augsburg/en' }],
    })

    fireEvent.change(getByPlaceholderText('search:searchContent'), { target: { value: 'testQuery' } })
    await waitFor(() => {
      expect(router.state.location.search).toBe('?query=testQuery')
    })
    await router.navigate(-1)

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/augsburg/en')
    })
  })

  it('should remove ?query= when filteredText is empty', () => {
    const query = '?query=RemoveThis'

    const { getByPlaceholderText } = renderSearch({ query })

    fireEvent.change(getByPlaceholderText('search:searchContent'), {
      target: {
        value: '',
      },
    })

    expect(global.window.location.href).toMatch(/^((?!\?query=).)*$/)
  })

  it('should allow opening chat on the search page', async () => {
    const { router } = renderRoute(searchPage, { routePattern, pathname })

    await router.navigate({ pathname, search: '?chat=true' })

    await waitFor(() => {
      expect(router.state.location.search).toBe('?chat=true')
    })
  })

  describe('result type filter', () => {
    it('should only show filters for types contained in the results', () => {
      mocked(useLoadSearchDocuments).mockImplementation(() => ({
        ...hookReturn,
        data: [...categoryModels, ...placeModels],
      }))
      const { getByRole, queryByRole } = renderSearch({ query: '?query=Arbeit' })

      expect(getByRole('button', { name: 'search:types.all' })).toBeTruthy()
      expect(getByRole('button', { name: 'search:types.categories' })).toBeTruthy()
      expect(getByRole('button', { name: 'search:types.places' })).toBeTruthy()
      expect(queryByRole('button', { name: 'search:types.events' })).toBeNull()
    })

    it('should filter the results by type', async () => {
      const { getByRole, getAllByText, queryByText, router } = renderSearch({ query: '?query=Arbeit' })

      fireEvent.click(getByRole('button', { name: 'search:types.events' }))

      await waitFor(() => expect(router.state.location.search).toContain('searchFilter=events'))
      expect(getAllByText(event0.title)).toBeTruthy()
      expect(queryByText(category1.title)).toBeNull()
      expect(queryByText(place0.title)).toBeNull()

      fireEvent.click(getByRole('button', { name: 'search:types.all' }))

      await waitFor(() => expect(router.state.location.search).not.toContain('searchFilter='))
      expect(getAllByText(category1.title)).toBeTruthy()
    })
  })

  describe('search history', () => {
    const setSearchHistory = (searchHistory: string[]) =>
      localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(searchHistory))
    const getSearchHistory = () => JSON.parse(localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY) ?? '[]')

    it('should only show the search hint and history if no query is entered', () => {
      setSearchHistory(['Arbeit'])
      const { getByText, queryByText, getByPlaceholderText } = renderSearch()

      expect(getByText('search:hint')).toBeTruthy()
      expect(getByText('search:recentSearches')).toBeTruthy()

      fireEvent.change(getByPlaceholderText('search:searchContent'), { target: { value: 'Wohnung' } })

      expect(queryByText('search:hint')).toBeNull()
      expect(queryByText('search:recentSearches')).toBeNull()
    })

    it('should search for a recent search', () => {
      setSearchHistory(['Arbeit'])
      const { getByText, getByPlaceholderText } = renderSearch()

      fireEvent.click(getByText('Arbeit'))

      expect(getByPlaceholderText('search:searchContent')).toHaveValue('Arbeit')
    })

    it('should add the query to the search history when the search input loses focus', () => {
      setSearchHistory(['Wohnung', 'arbeit'])
      const { getByPlaceholderText } = renderSearch()

      fireEvent.change(getByPlaceholderText('search:searchContent'), { target: { value: 'Arbeit ' } })
      fireEvent.blur(getByPlaceholderText('search:searchContent'))

      expect(getSearchHistory()).toEqual(['Arbeit', 'Wohnung'])
    })

    it('should clear the search history', () => {
      setSearchHistory(['Arbeit'])
      const { getByRole, queryByText } = renderSearch()

      fireEvent.click(getByRole('button', { name: 'search:clearSearchHistory' }))

      expect(queryByText('Arbeit')).toBeNull()
      expect(getSearchHistory()).toEqual([])
    })
  })
})
