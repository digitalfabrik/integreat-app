import { Settings } from 'luxon'

import { LocationType } from '../../constants/map.ts'
import { createLocation, createOpeningHours, createPlace, createPlaceCategory } from '../../testing/index.ts'
import { prepareMapFeatures } from '../map.ts'
import { preparePlaces, sortPlaces } from '../places.ts'

const gastronomy = createPlaceCategory({ id: 10, name: 'Gastronomie' })
const service = createPlaceCategory({ id: 6, name: 'Dienstleistung', iconName: 'service', color: '#3700D2' })
const openAllDay = [createOpeningHours({ openAllDay: true })]

const place1 = createPlace({
  id: 1,
  path: '/augsburg/de/places/test',
  title: 'Test Title',
  category: gastronomy,
  location: createLocation({ longitude: 30, latitude: 30 }),
  openingHours: openAllDay,
})
const place2 = createPlace({
  id: 2,
  path: '/augsburg/en/places/test_path_2',
  title: 'test title 2',
  category: service,
  location: createLocation({ longitude: 15, latitude: 15 }),
  openingHours: [createOpeningHours({ timeSlots: [{ start: '08:00', end: '18:00', timezone: 'Europe/Berlin' }] })],
})
const place3 = createPlace({
  id: 3,
  path: '/augsburg/en/places/another_test_path',
  title: 'Another test title',
  category: gastronomy,
  location: createLocation({ longitude: 30 + 0.00001, latitude: 30 - 0.00001 }),
  openingHours: null,
})
const place4 = createPlace({
  id: 4,
  path: '/augsburg/de/places/test_similar_coordinate',
  title: 'Test Title 4',
  category: gastronomy,
  location: createLocation({ longitude: 30, latitude: 30 }),
  openingHours: openAllDay,
})
const places = [place1, place2, place3, place4]

jest.useFakeTimers({ now: new Date('2023-10-02T15:23:57.443+02:00') })

describe('sortPlaces', () => {
  const longitude = 30
  const latitude = 30
  const userLocation: LocationType = [longitude, latitude]

  it('should sort features by distance ascending', () => {
    expect(sortPlaces([place2, place1, place3], userLocation)).toEqual([place1, place3, place2])
  })

  it('should sort features by name ascending', () => {
    expect(sortPlaces([place2, place1, place3], null)).toEqual([place3, place1, place2])
  })
})

describe('isCurrentlyOpen', () => {
  beforeAll(() => {
    jest.useFakeTimers({ now: new Date('2025-10-13T13:00:00.443+02:00') })
  })
  afterEach(() => {
    Settings.defaultZone = 'system'
  })

  it('should return true when currently open in Berlin at 13:00 and it is not all day', () => {
    Settings.defaultZone = 'Europe/Berlin'
    expect(place2.isCurrentlyOpen).toBe(true)
  })

  it('should return true when currently open in New York at 07:00 and it is not all day', () => {
    Settings.defaultZone = 'America/New_York'
    expect(place2.isCurrentlyOpen).toBe(true)
  })

  it('should return false when closed in Auckland at 01:00 and it is not all day', () => {
    Settings.defaultZone = 'Pacific/Auckland'
    expect(place2.isCurrentlyOpen).toBe(false)
  })

  it('should return true when it is all day despite New York time at 07:00', () => {
    Settings.defaultZone = 'America/New_York'
    expect(place1.isCurrentlyOpen).toBe(true)
  })
})

describe('preparePlaces', () => {
  it('should apply filters', () => {
    const data1 = preparePlaces({
      places,
      params: { slug: undefined, multiPlace: undefined, placeCategoryId: 10, currentlyOpen: true },
    })
    expect(data1.places).toEqual([place1, place4])
    expect(data1.mapFeatures).toEqual(prepareMapFeatures([place1, place4]))
    expect(data1.place).toBeUndefined()
    expect(data1.mapFeature).toBeUndefined()

    const data2 = preparePlaces({
      places,
      params: { slug: undefined, multiPlace: undefined, placeCategoryId: 6, currentlyOpen: true },
    })
    expect(data2.places).toEqual([place2])
    expect(data2.mapFeatures).toEqual(prepareMapFeatures([place2]))
    expect(data2.place).toBeUndefined()
    expect(data2.mapFeature).toBeUndefined()

    const data3 = preparePlaces({
      places,
      params: { slug: undefined, multiPlace: undefined, placeCategoryId: 10, currentlyOpen: undefined },
    })
    expect(data3.places).toEqual([place1, place3, place4])
    expect(data3.mapFeatures).toEqual(prepareMapFeatures([place1, place3, place4]))
    expect(data3.place).toBeUndefined()
    expect(data3.mapFeature).toBeUndefined()

    const data4 = preparePlaces({
      places,
      params: { slug: undefined, multiPlace: undefined, placeCategoryId: undefined, currentlyOpen: undefined },
    })
    expect(data4.places).toEqual([place1, place2, place3, place4])
    expect(data4.mapFeatures).toEqual(prepareMapFeatures([place1, place2, place3, place4]))
    expect(data4.place).toBeUndefined()
    expect(data4.mapFeature).toBeUndefined()
  })

  it('should handle multiPlaces correctly', () => {
    const data1 = preparePlaces({
      places,
      params: { slug: undefined, multiPlace: 0, placeCategoryId: undefined, currentlyOpen: undefined },
    })
    expect(data1.places).toEqual([place1, place4])
    expect(data1.mapFeatures).toEqual(prepareMapFeatures([place1, place2, place3, place4]))
    expect(data1.mapFeature).toEqual(prepareMapFeatures([place1, place4])[0])
    expect(data1.place).toBeUndefined()

    const data2 = preparePlaces({
      places,
      params: { slug: undefined, multiPlace: 0, placeCategoryId: undefined, currentlyOpen: true },
    })
    expect(data2.places).toEqual([place1, place4])
    expect(data2.mapFeatures).toEqual(prepareMapFeatures([place1, place2, place4]))
    expect(data2.mapFeature).toEqual(prepareMapFeatures([place1, place4])[0])
    expect(data2.place).toBeUndefined()

    const data3 = preparePlaces({
      places,
      params: { slug: undefined, multiPlace: 3, placeCategoryId: undefined, currentlyOpen: undefined },
    })
    expect(data3.places).toEqual([place1, place2, place3, place4])
    expect(data3.mapFeatures).toEqual(prepareMapFeatures([place1, place2, place3, place4]))
    expect(data3.mapFeature).toBeUndefined()
    expect(data3.place).toBeUndefined()
  })

  it('should only combine places with exactly the same coordinates', () => {
    const features = prepareMapFeatures([place1, place2, place3, place4])

    expect(features.map(feature => feature.properties.places.length)).toEqual([2, 1, 1])
    expect(features[0]?.geometry.coordinates).toEqual(place1.location.coordinates)
    expect(features[2]?.geometry.coordinates).toEqual(place3.location.coordinates)
  })

  it('should handle slugs correctly', () => {
    const data1 = preparePlaces({
      places,
      params: { slug: 'test', multiPlace: undefined, placeCategoryId: undefined, currentlyOpen: undefined },
    })
    expect(data1.places).toEqual([place1, place2, place3, place4])
    expect(data1.mapFeatures).toEqual(prepareMapFeatures([place1, place2, place3, place4]))
    expect(data1.mapFeature).toEqual(prepareMapFeatures([place1, place4])[0])
    expect(data1.place).toEqual(place1)

    const data2 = preparePlaces({
      places,
      params: { slug: 'test_similar_coordinate', multiPlace: 0, placeCategoryId: undefined, currentlyOpen: undefined },
    })
    expect(data2.places).toEqual([place1, place4])
    expect(data2.mapFeatures).toEqual(prepareMapFeatures([place1, place2, place3, place4]))
    expect(data2.mapFeature).toEqual(prepareMapFeatures([place1, place2, place3, place4])[0])
    expect(data2.place).toEqual(place4)

    const data3 = preparePlaces({
      places,
      params: { slug: 'test', multiPlace: 0, placeCategoryId: undefined, currentlyOpen: true },
    })
    expect(data3.places).toEqual([place1, place4])
    expect(data3.mapFeatures).toEqual(prepareMapFeatures([place1, place2, place4]))
    expect(data3.mapFeature).toEqual(prepareMapFeatures([place1, place4])[0])
    expect(data3.place).toEqual(place1)
  })

  it('should prepare place categories', () => {
    const { placeCategories: placeCategories1, placeCategory: placeCategory1 } = preparePlaces({
      places,
      params: { slug: 'test', multiPlace: 0, placeCategoryId: undefined, currentlyOpen: true },
    })
    expect(placeCategories1).toEqual([place2.category, place3.category])
    expect(placeCategory1).toBeUndefined()

    const { placeCategories: placeCategories2, placeCategory: placeCategory2 } = preparePlaces({
      places: [...places, ...places],
      params: { slug: 'test', multiPlace: 0, placeCategoryId: 10, currentlyOpen: true },
    })
    expect(placeCategories2).toEqual([place2.category, place3.category])
    expect(placeCategory2).toEqual(place1.category)
  })
})
