import { fireEvent } from '@testing-library/react'
import React from 'react'

import { createRegion } from 'shared/testing'

import useUserLocation from '../../hooks/useUserLocation'
import { renderWithRouterAndTheme } from '../../testing/render'
import NearbyRegions from '../NearbyRegions'

jest.mock('../../hooks/useUserLocation')

const { mocked } = jest

describe('NearbyRegions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const refresh = jest.fn()
  const regions = [createRegion({ name: 'Stadt Augsburg', latitude: 48.369696, longitude: 10.892578 })]

  const renderNearbyRegions = (userLocation: [number, number] | null) => {
    mocked(useUserLocation).mockReturnValue({
      data: userLocation,
      refresh,
      error: null,
      loading: false,
      setData: jest.fn(),
    })
    return renderWithRouterAndTheme(<NearbyRegions regions={regions} language='de' filterText='' />)
  }

  it('should request the location on click if it is not available', () => {
    const { getByRole } = renderNearbyRegions(null)

    fireEvent.click(getByRole('button', { name: 'userLocation:locationAccessRequired' }))

    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('should only show a hint if no region is nearby', () => {
    const { getByText, queryByRole } = renderNearbyRegions([0, 0])

    expect(getByText('regions:nearby.nothingFound')).toBeTruthy()
    expect(queryByRole('button')).toBeNull()
  })

  it('should show nearby regions', () => {
    const { getByText } = renderNearbyRegions([10.892578, 48.369696])

    expect(getByText('Stadt Augsburg')).toBeTruthy()
  })
})
