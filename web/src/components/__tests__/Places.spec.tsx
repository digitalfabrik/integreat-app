import { fireEvent } from '@testing-library/react'
import React from 'react'

import { pathnameFromRouteInformation, PLACES_ROUTE, queryStringFromRouteInformation } from 'shared'
import { createLocation, createPlace, createPlaceCategory, createRegion } from 'shared/testing'

import { RoutePatterns } from '../../routes'
import { renderRoute } from '../../testing/render'
import Places from '../Places'

jest.mock('../MapView')
jest.mock('../Page')

describe('Places', () => {
  const sharedLocation = createLocation({ id: 0, latitude: 30, longitude: 30 })
  const place0 = createPlace({ id: 1, location: sharedLocation })
  const place1 = createPlace({
    id: 2,
    content: 'Content of place 2',
    category: createPlaceCategory({ id: 6, name: 'Dienstleistung', iconName: 'service' }),
    location: createLocation({ id: 1, latitude: 15, longitude: 15 }),
  })
  const place2 = createPlace({
    id: 3,
    location: createLocation({ id: 2, latitude: 30 - 0.00001, longitude: 30 + 0.00001 }),
  })
  const place3 = createPlace({ id: 4, location: sharedLocation })
  const places = [place0, place1, place2, place3]
  const region = createRegion({ placesEnabled: true })

  const renderPlaces = ({
    slug = undefined,
    multiPlace = undefined,
    placeCategoryId = undefined,
    loading = false,
  }: {
    slug?: string
    multiPlace?: number
    placeCategoryId?: number
    loading?: boolean
  }) => {
    const routeInformation = {
      regionCode: region.code,
      languageCode: 'de',
      route: PLACES_ROUTE,
      multiPlace,
      slug,
      placeCategoryId,
    }
    const pathname = pathnameFromRouteInformation(routeInformation)
    const query = queryStringFromRouteInformation(routeInformation)
    return renderRoute(<Places places={places} userLocation={null} region={region} loading={loading} />, {
      routePattern: `/:regionCode/:languageCode/${RoutePatterns[PLACES_ROUTE]}`,
      childPattern: ':slug',
      pathname,
      searchParams: query,
    })
  }

  it('should show failure if place is not found', async () => {
    const { queryByText, getByText } = renderPlaces({ slug: 'invalid' })

    expect(getByText('places:error.notFound')).toBeTruthy()
    expect(queryByText(place0.title)).toBeFalsy()
    expect(queryByText(place1.title)).toBeFalsy()
    expect(queryByText(place2.title)).toBeFalsy()

    fireEvent.click(getByText('common:actions.back'))

    expect(getByText(place0.title)).toBeTruthy()

    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()
    expect(queryByText('pageNotFound')).toBeFalsy()
  })

  it('should show list and select place', () => {
    const { queryByText, getByText } = renderPlaces({})

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()

    fireEvent.click(getByText(place1.title))

    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place1.content)).toBeTruthy()
    expect(queryByText(place0.title)).toBeFalsy()
    expect(queryByText(place2.title)).toBeFalsy()

    fireEvent.click(getByText('Map Press'))

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()
  })

  it('should select multiPlace and filter list', () => {
    const { queryByText, getByText } = renderPlaces({})

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()
    expect(getByText(place3.title)).toBeTruthy()

    expect(getByText('Feature-0')).toBeTruthy()
    expect(getByText(`Feature-${place1.title}`)).toBeTruthy()
    expect(getByText(`Feature-${place2.title}`)).toBeTruthy()
    expect(queryByText(`Feature-${place0.title}`)).toBeFalsy()
    expect(queryByText(`Feature-${place3.title}`)).toBeFalsy()

    fireEvent.click(getByText('Feature-0'))

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place3.title)).toBeTruthy()
    expect(queryByText(place1.title)).toBeFalsy()
    expect(queryByText(place2.title)).toBeFalsy()

    expect(getByText(`Feature-${place1.title}`)).toBeTruthy()

    fireEvent.click(getByText('Map Press'))

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()
    expect(getByText(place3.title)).toBeTruthy()
  })

  it('should select place on map', () => {
    const { queryByText, getByText } = renderPlaces({})

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()

    fireEvent.click(getByText(`Feature-${place1.title}`))

    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place1.content)).toBeTruthy()
    expect(queryByText(place0.title)).toBeFalsy()
    expect(queryByText(place2.title)).toBeFalsy()

    fireEvent.click(getByText('Map Press'))

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()
  })

  it('should select multiPlace initially', () => {
    const { queryByText, getByText } = renderPlaces({ multiPlace: 0 })

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place3.title)).toBeTruthy()
    expect(queryByText(place1.title)).toBeFalsy()
    expect(queryByText(place2.title)).toBeFalsy()

    expect(getByText(`Feature-${place1.title}`)).toBeTruthy()
    fireEvent.click(getByText(`Feature-${place1.title}`))

    expect(getByText(place1.title)).toBeTruthy()
    expect(queryByText(place0.title)).toBeFalsy()
    expect(queryByText(place3.title)).toBeFalsy()

    fireEvent.click(getByText('Map Press'))

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()
    expect(getByText(place3.title)).toBeTruthy()
  })

  it('should filter places', () => {
    const { queryByText, getAllByText, getByText } = renderPlaces({ placeCategoryId: 10 })

    // Chip button + three places with category Gastronomie
    expect(getAllByText('Gastronomie')).toHaveLength(4)
    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()
    expect(getByText(place3.title)).toBeTruthy()
    expect(queryByText(place1.title)).toBeFalsy()

    expect(getByText('Feature-0')).toBeTruthy()
    expect(getByText(`Feature-${place2.title}`)).toBeTruthy()
    expect(queryByText(`Feature-${place1.title}`)).toBeFalsy()

    // Remove filter
    fireEvent.click(getAllByText('Gastronomie')[3]!)

    // Three places with category Gastronomie
    expect(getAllByText('Gastronomie')).toHaveLength(3)
    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()
    expect(getByText(place3.title)).toBeTruthy()

    expect(getByText('Feature-0')).toBeTruthy()
    expect(getByText(`Feature-${place1.title}`)).toBeTruthy()
    expect(getByText(`Feature-${place2.title}`)).toBeTruthy()

    // Open place filters
    fireEvent.click(getByText('places:filter.adjust'))

    expect(getAllByText('Gastronomie')).toHaveLength(4)
    expect(getAllByText('Dienstleistung')).toHaveLength(2)

    // Select Dienstleistung filter and close filters
    fireEvent.click(getAllByText('Dienstleistung')[1]!)
    fireEvent.click(getByText('places:filter.show 1'))

    // Chip button + one place with category Dienstleistung
    expect(getAllByText('Dienstleistung')).toHaveLength(2)
    expect(getByText(place1.title)).toBeTruthy()
    expect(queryByText(place0.title)).toBeFalsy()
    expect(queryByText(place2.title)).toBeFalsy()
    expect(queryByText(place3.title)).toBeFalsy()

    expect(getByText(`Feature-${place1.title}`)).toBeTruthy()
    expect(queryByText('Feature-0')).toBeFalsy()
    expect(queryByText(`Feature-${place2.title}`)).toBeFalsy()
  })
})
