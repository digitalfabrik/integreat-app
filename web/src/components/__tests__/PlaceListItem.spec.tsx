import { fireEvent } from '@testing-library/react'
import React from 'react'

import { createPlace } from 'shared/testing'

import { renderWithRouterAndTheme } from '../../testing/render'
import PlaceListItem from '../PlaceListItem'

describe('PlaceListItem', () => {
  const onClick = jest.fn()
  const place = createPlace()

  it('should render list item information', () => {
    const { getByText } = renderWithRouterAndTheme(<PlaceListItem onClick={onClick} place={place} distance={3.1} />)

    expect(getByText(place.title)).toBeTruthy()
    expect(getByText('places:distance 3.1')).toBeTruthy()
    expect(getByText(place.category.name)).toBeTruthy()
  })

  it('should call onClick when clicked', () => {
    const { getByRole, queryByText } = renderWithRouterAndTheme(
      <PlaceListItem onClick={onClick} place={place} distance={null} />,
    )

    expect(queryByText('places:distance', { exact: false })).toBeFalsy()
    fireEvent.click(getByRole('link'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
