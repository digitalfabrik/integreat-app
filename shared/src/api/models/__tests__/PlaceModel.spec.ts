import { createLocation, createOpeningHours, createPlace } from '../../../testing/index.ts'

describe('PlaceModel', () => {
  const place = createPlace({
    path: '/augsburg/de/places/test',
    title: 'Test Title',
    location: createLocation({ id: 0 }),
    openingHours: [createOpeningHours({ openAllDay: true })],
  })

  const expectedGeoJsonPlace = {
    id: 0,
    title: 'Test Title',
    symbol: 'gastronomy_#1DC6C6',
    slug: 'test',
  }

  const expectedOpeningHoursJson = [
    {
      _timeSlots: [{ end: '18:00', start: '08:00', timezone: 'Europe/Berlin' }],
      _openAllDay: true,
      _closedAllDay: false,
      _appointmentOnly: false,
    },
  ]

  it('should return geo location', () => {
    expect(place.getFeature()).toEqual(expectedGeoJsonPlace)
  })

  it('should return openingHours', () => {
    expect(place.openingHours).toEqual(expectedOpeningHoursJson)
  })
})
