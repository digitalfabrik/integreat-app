import { fireEvent } from '@testing-library/react-native'
import React from 'react'

import render from '../../testing/render'
import SearchHistory from '../SearchHistory'

describe('SearchHistory', () => {
  const onSelect = jest.fn()
  const onClear = jest.fn()

  const renderSearchHistory = (searchHistory: string[]) =>
    render(<SearchHistory searchHistory={searchHistory} onSelect={onSelect} onClear={onClear} />)

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render nothing if there is no search history', async () => {
    const { queryByText } = await renderSearchHistory([])

    expect(queryByText('search:recentSearches')).toBeNull()
  })

  it('should select a recent search', async () => {
    const { getByText } = await renderSearchHistory(['Arbeit', 'Wohnung'])

    expect(getByText('search:recentSearches')).toBeTruthy()
    fireEvent.press(getByText('Wohnung'))

    expect(onSelect).toHaveBeenCalledWith('Wohnung')
  })

  it('should clear the search history', async () => {
    const { getByRole } = await renderSearchHistory(['Arbeit'])

    fireEvent.press(getByRole('button', { name: 'search:clearSearchHistory' }))

    expect(onClear).toHaveBeenCalledTimes(1)
  })
})
