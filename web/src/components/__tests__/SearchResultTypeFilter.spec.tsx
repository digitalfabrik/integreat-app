import { fireEvent } from '@testing-library/react'
import React from 'react'

import { CATEGORIES_ROUTE, PLACES_ROUTE } from 'shared'

import { renderWithTheme } from '../../testing/render'
import SearchResultTypeFilter from '../SearchResultTypeFilter'

describe('SearchResultTypeFilter', () => {
  const onChange = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render nothing if there is only one type', () => {
    const { queryByRole } = renderWithTheme(
      <SearchResultTypeFilter types={[CATEGORIES_ROUTE]} value={undefined} onChange={onChange} />,
    )

    expect(queryByRole('button', { name: 'search:types.all' })).toBeNull()
  })

  it('should select a type and all types', () => {
    const { getByRole, queryByRole } = renderWithTheme(
      <SearchResultTypeFilter types={[CATEGORIES_ROUTE, PLACES_ROUTE]} value={PLACES_ROUTE} onChange={onChange} />,
    )

    expect(getByRole('button', { name: 'search:types.places' })).toHaveAttribute('aria-pressed', 'true')
    expect(queryByRole('button', { name: 'search:types.events' })).toBeNull()

    fireEvent.click(getByRole('button', { name: 'search:types.categories' }))
    expect(onChange).toHaveBeenLastCalledWith(CATEGORIES_ROUTE)

    fireEvent.click(getByRole('button', { name: 'search:types.all' }))
    expect(onChange).toHaveBeenLastCalledWith(undefined)
  })

  it('should not deselect the selected type', () => {
    const { getByRole } = renderWithTheme(
      <SearchResultTypeFilter types={[CATEGORIES_ROUTE, PLACES_ROUTE]} value={undefined} onChange={onChange} />,
    )

    fireEvent.click(getByRole('button', { name: 'search:types.all' }))

    expect(onChange).not.toHaveBeenCalled()
  })
})
