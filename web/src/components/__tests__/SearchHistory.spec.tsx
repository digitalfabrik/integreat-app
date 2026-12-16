import { fireEvent } from '@testing-library/react'
import React from 'react'

import { renderWithTheme } from '../../testing/render'
import SearchHistory from '../SearchHistory'

describe('SearchHistory', () => {
  const onSelect = jest.fn()
  const onClear = jest.fn()

  const renderSearchHistory = (searchHistory: string[]) =>
    renderWithTheme(<SearchHistory searchHistory={searchHistory} onSelect={onSelect} onClear={onClear} />)

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render nothing if there is no search history', () => {
    const { queryByText } = renderSearchHistory([])

    expect(queryByText('search:recentSearches')).toBeNull()
  })

  it('should select a recent search', () => {
    const { getByText } = renderSearchHistory(['Arbeit', 'Wohnung'])

    expect(getByText('search:recentSearches')).toBeTruthy()
    fireEvent.click(getByText('Wohnung'))

    expect(onSelect).toHaveBeenCalledWith('Wohnung')
  })

  it('should clear the search history', () => {
    const { getByRole } = renderSearchHistory(['Arbeit'])

    fireEvent.click(getByRole('button', { name: 'search:clearSearchHistory' }))

    expect(onClear).toHaveBeenCalledTimes(1)
  })
})
