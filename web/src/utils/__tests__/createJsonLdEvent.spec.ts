import { DateTime } from 'luxon'

import { createDate, createEvent, createFeaturedImage, createLocationWithoutCoordinates } from 'shared/testing'

import createJsonLdEvent from '../createJsonLdEvent'

describe('createJsonLdEvent', () => {
  it('should create correct json-ld', () => {
    const eventModel = createEvent({
      title: 'Sample Event',
      excerpt: 'This is a sample event. Have fun sampling.',
      date: createDate({
        startDate: DateTime.fromISO('2017-11-18T09:30:00.000Z'),
        endDate: DateTime.fromISO('2017-11-19T09:30:00.000Z'),
      }),
      location: createLocationWithoutCoordinates({
        name: 'Café Tür an Tür',
        address: 'Wertachstr. 29',
        town: 'Augsburg',
        postcode: '86153',
        country: 'DE',
      }),
      featuredImage: createFeaturedImage({
        thumbnail: { url: '/thumbnail.jpg', width: 10, height: 10 },
        medium: { url: '/medium.jpg', width: 20, height: 20 },
        large: { url: '/medium.jpg', width: 30, height: 30 },
        full: { url: '/full.jpg', width: 40, height: 40 },
      }),
    })
    expect(createJsonLdEvent(eventModel)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: 'Sample Event',
      startDate: '2017-11-18T10:30:00.000+01:00',
      eventStatus: 'https://schema.org/EventScheduled',
      description: 'This is a sample event. Have fun sampling.',
      location: {
        '@type': 'Place',
        name: 'Café Tür an Tür',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Wertachstr. 29',
          addressLocality: 'Augsburg',
          postalCode: '86153',
          addressCountry: 'DE',
        },
      },
      endDate: '2017-11-19T10:30:00.000+01:00',
      image: ['/thumbnail.jpg', '/medium.jpg', '/medium.jpg', '/full.jpg'],
    })
  })
})
