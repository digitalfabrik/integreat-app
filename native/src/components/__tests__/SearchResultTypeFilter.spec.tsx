import { fireEvent } from '@testing-library/react-native'
import React from 'react'

import { CATEGORIES_ROUTE, PLACES_ROUTE } from 'shared'

import render from '../../testing/render'
import SearchResultTypeFilter from '../SearchResultTypeFilter'

describe('SearchResultTypeFilter', () => {
  const onChange = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render nothing if there is only one type', async () => {
    const { queryByRole } = await render(
      <SearchResultTypeFilter types={[CATEGORIES_ROUTE]} value={undefined} onChange={onChange} />,
    )

    expect(queryByRole('button', { name: 'search:types.all' })).toBeNull()
  })

  it('should select a type and all types', async () => {
    const { getByRole, queryByRole } = await render(
      <SearchResultTypeFilter types={[CATEGORIES_ROUTE, PLACES_ROUTE]} value={PLACES_ROUTE} onChange={onChange} />,
    )

    expect(getByRole('button', { name: 'search:types.places', selected: true })).toBeTruthy()
    expect(queryByRole('button', { name: 'search:types.events' })).toBeNull()

    fireEvent.press(getByRole('button', { name: 'search:types.categories' }))
    expect(onChange).toHaveBeenLastCalledWith(CATEGORIES_ROUTE)

    fireEvent.press(getByRole('button', { name: 'search:types.all' }))
    expect(onChange).toHaveBeenLastCalledWith(undefined)
  })
})
