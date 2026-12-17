import { fireEvent } from '@testing-library/react-native'
import React from 'react'

import { FEEDBACK_ROUTE, SEARCH_ROUTE } from 'shared'
import { ExtendedDocumentModel } from 'shared/api'
import { createCategory, createEvent, createPlace } from 'shared/testing'

import TestingAppContext from '../../testing/TestingAppContext'
import createNavigationMock from '../../testing/createNavigationPropMock'
import render from '../../testing/render'
import { defaultSettings } from '../../utils/AppSettings'
import Search, { SearchProps } from '../Search'

jest.mock('@react-native-community/netinfo', () => ({ useNetInfo: jest.fn(() => ({ isConnected: true })) }))
jest.mock('../../utils/openExternalUrl', () => async () => undefined)
jest.mock('react-native-inappbrowser-reborn', () => ({
  isAvailable: () => false,
}))

jest.mock('shared', () => ({
  ...jest.requireActual('shared'),
  useDebounce: (value: string) => value,
  useSearch: ({ userLanguageDocuments, query }: { userLanguageDocuments: ExtendedDocumentModel[]; query: string }) => ({
    data: query === 'no results, please' ? [] : userLanguageDocuments,
    error: null,
    loading: false,
  }),
}))

describe('Search', () => {
  const updateSettings = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  const languageCode = 'de'
  const regionCode = 'augsburg'

  const documents = [createCategory({ id: 1 }), createEvent({ id: 2 }), createPlace({ id: 3 })]

  const props: SearchProps = {
    userLanguageDocuments: documents,
    sourceLanguageDocuments: [],
    languageCode,
    regionCode,
    navigation: createNavigationMock(),
    initialSearchText: '',
    isChatEnabled: false,
  }

  const renderSearch = (props: SearchProps, searchHistory: string[] = []) =>
    render(
      <TestingAppContext settings={{ searchHistory }} updateSettings={updateSettings}>
        <Search {...props} />
      </TestingAppContext>,
    )

  it('should show nothing found if there are no search results', async () => {
    const { getByText, getByPlaceholderText } = await renderSearch(props)

    await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'no results, please')

    expect(getByText('feedback:search.noResultsInUserLanguage')).toBeTruthy()
  })

  it('should open with an initial search text if one is supplied', async () => {
    const initialSearchText = 'zeugnis'
    const { getByPlaceholderText } = await renderSearch({ ...props, initialSearchText })
    expect(getByPlaceholderText('search:searchContent').props.value).toBe(initialSearchText)
  })

  it('should show the search results for a query', async () => {
    const { getByPlaceholderText, getByText } = await renderSearch(props)

    await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'zeugnis')

    expect(getByText(documents[0]!.title)).toBeTruthy()
  })

  it('should show feedback below the results if something was found but was unwanted', async () => {
    const { getByPlaceholderText, findByText } = await renderSearch(props)

    await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'zeugnis')

    expect(await findByText('feedback:search.informationNotFound')).toBeDefined()
  })

  it('should show feedback if nothing was found', async () => {
    const { getByPlaceholderText, getByText } = await renderSearch(props)

    await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'no results, please')

    expect(getByText('feedback:search.noResultsInUserLanguage')).toBeTruthy()
    expect(getByText('feedback:search.informUs')).toBeTruthy()
  })

  it('should navigate to feedback with the current query', async () => {
    const { getByPlaceholderText, getByLabelText, getByText } = await renderSearch(props)

    await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'zeugnis')
    await fireEvent.press(getByLabelText('common:labels.menu'))
    await fireEvent.press(getByText('feedback:title'))

    expect(props.navigation.navigate).toHaveBeenCalledWith(
      FEEDBACK_ROUTE,
      expect.objectContaining({ routeName: SEARCH_ROUTE, query: 'zeugnis' }),
    )
  })

  describe('result type filter', () => {
    it('should only show filters for types contained in the results', async () => {
      const { getByPlaceholderText, getByRole, queryByRole } = await renderSearch({
        ...props,
        userLanguageDocuments: [documents[0]!, documents[2]!],
      })

      await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'zeugnis')

      expect(getByRole('button', { name: 'search:types.all' })).toBeTruthy()
      expect(getByRole('button', { name: 'search:types.categories' })).toBeTruthy()
      expect(getByRole('button', { name: 'search:types.places' })).toBeTruthy()
      expect(queryByRole('button', { name: 'search:types.events' })).toBeNull()
    })

    it('should filter the results by type', async () => {
      const { getByPlaceholderText, getByRole, getByText, queryByText } = await renderSearch(props)

      await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'zeugnis')
      await fireEvent.press(getByRole('button', { name: 'search:types.events' }))

      expect(getByText(documents[1]!.title)).toBeTruthy()
      expect(queryByText(documents[0]!.title)).toBeNull()
      expect(queryByText(documents[2]!.title)).toBeNull()

      await fireEvent.press(getByRole('button', { name: 'search:types.all' }))

      expect(getByText(documents[0]!.title)).toBeTruthy()
    })
  })

  describe('search history', () => {
    it('should only show the search hint and history if no query is entered', async () => {
      const { getByText, queryByText, getByPlaceholderText } = await renderSearch(props, ['Arbeit'])

      expect(getByText('search:hint')).toBeTruthy()
      expect(getByText('search:recentSearches')).toBeTruthy()
      expect(getByText('Arbeit')).toBeTruthy()

      await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'zeugnis')

      expect(queryByText('search:hint')).toBeNull()
      expect(queryByText('search:recentSearches')).toBeNull()
    })

    it('should search for a recent search', async () => {
      const { getByText, getByPlaceholderText } = await renderSearch(props, ['Arbeit'])

      await fireEvent.press(getByText('Arbeit'))

      expect(getByPlaceholderText('search:searchContent').props.value).toBe('Arbeit')
    })

    it('should add the query to the search history when the search input loses focus', async () => {
      const { getByPlaceholderText } = await renderSearch(props)

      await fireEvent.changeText(getByPlaceholderText('search:searchContent'), 'zeugnis')
      await fireEvent(getByPlaceholderText('search:searchContent'), 'blur')

      const update = updateSettings.mock.calls[0][0]
      expect(update({ ...defaultSettings, searchHistory: ['Wohnung'] })).toEqual({
        searchHistory: ['zeugnis', 'Wohnung'],
      })
    })

    it('should clear the search history', async () => {
      const { getByRole } = await renderSearch(props, ['Arbeit'])

      await fireEvent.press(getByRole('button', { name: 'search:clearSearchHistory' }))

      expect(updateSettings).toHaveBeenCalledWith({ searchHistory: [] })
    })
  })
})
