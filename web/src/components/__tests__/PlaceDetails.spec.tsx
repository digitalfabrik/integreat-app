import React from 'react'

import { createContact, createOrganization, createPlace } from 'shared/testing'

import { renderWithRouterAndTheme } from '../../testing/render'
import PlaceDetails from '../PlaceDetails'

describe('PlaceDetails', () => {
  const places = [
    createPlace({
      id: 1,
      content: 'Content of place 1',
      contacts: [createContact()],
      organization: createOrganization(),
      barrierFree: true,
    }),
    createPlace({ id: 2, barrierFree: false }),
    createPlace({ id: 3, barrierFree: null }),
  ]
  const distance = 3

  it('should render the place information', () => {
    const place = places[0]!
    const { getByText } = renderWithRouterAndTheme(<PlaceDetails place={place} distance={distance} />)

    expect(getByText(place.category.name)).toBeTruthy()
    expect(getByText(`places:distance`, { exact: false })).toBeTruthy()
    expect(getByText(place.location.address)).toBeTruthy()
    expect(getByText(`${place.location.postcode} ${place.location.town}`)).toBeTruthy()
    expect(getByText('common:contacts.title')).toBeTruthy()
    expect(getByText(place.content)).toBeTruthy()
    const contact = place.contacts[0]!
    expect(getByText(`${contact.name} | ${contact.areaOfResponsibility}`)).toBeTruthy()
    expect(getByText(contact.phoneNumber as string)).toBeTruthy()
    expect(getByText(contact.email as string)).toBeTruthy()
    expect(getByText('common:contacts.title')).toBeTruthy()
  })

  it('should not render the distance if it is null', () => {
    const place = places[0]!
    const { queryByText } = renderWithRouterAndTheme(<PlaceDetails place={place} distance={null} />)
    expect(queryByText('places:distance', { exact: false })).toBeFalsy()
  })

  it('should not render contacts section if there are no contacts', () => {
    const place = places[1]!
    const { queryByText } = renderWithRouterAndTheme(<PlaceDetails place={place} distance={distance} />)
    expect(queryByText('common:contacts.title')).toBeFalsy()
  })

  it('should render the opening hours', () => {
    const place = places[0]!
    const { getByText } = renderWithRouterAndTheme(<PlaceDetails place={place} distance={distance} />)
    expect(getByText('common:contacts.title')).toBeTruthy()
  })

  it('should render the content section', () => {
    const place = places[0]!
    const { getByText } = renderWithRouterAndTheme(<PlaceDetails place={place} distance={distance} />)
    expect(getByText(place.content)).toBeTruthy()
  })

  it('should show accessibility information for an accessible PLACE', () => {
    const accessiblePlace = places[0]!
    const { getByText } = renderWithRouterAndTheme(<PlaceDetails place={accessiblePlace} distance={distance} />)
    expect(getByText('places:accessible')).toBeTruthy()
  })

  it('should show accessibility information for a not accessible PLACE', () => {
    const notAccessiblePlace = places[1]!
    const { getByText } = renderWithRouterAndTheme(<PlaceDetails place={notAccessiblePlace} distance={distance} />)
    expect(getByText('places:notAccessible')).toBeTruthy()
  })

  it('should not show accessibility information for a PLACE with unknown accessibility', () => {
    const unknownAccessiblePlace = places[2]!
    const { queryByText } = renderWithRouterAndTheme(
      <PlaceDetails place={unknownAccessiblePlace} distance={distance} />,
    )
    expect(queryByText('places:accessible')).toBeFalsy()
    expect(queryByText('places:notAccessible')).toBeFalsy()
  })

  it('should show the PLACE organization if there is one', () => {
    const place = places[0]!
    const { getByText } = renderWithRouterAndTheme(<PlaceDetails place={place} distance={distance} />)
    expect(getByText(place.organization!.name)).toBeTruthy()
  })
})
