import Clipboard from '@react-native-clipboard/clipboard'
import { fireEvent, waitFor } from '@testing-library/react-native'
import React from 'react'
import { Text } from 'react-native'

import { createContact, createLocation, createOrganization, createPlace } from 'shared/testing'

import useSnackbar from '../../hooks/useSnackbar'
import renderWithTheme from '../../testing/render'
import PlaceDetails from '../PlaceDetails'

const mockOpenExternalUrl = jest.fn()
jest.mock('../../utils/openExternalUrl', () => ({ __esModule: true, default: () => mockOpenExternalUrl }))
jest.mock('@react-native-clipboard/clipboard', () => ({
  setString: jest.fn(),
}))
jest.mock('../../hooks/useSnackbar')
jest.mock('styled-components')
jest.mock('../../components/RemoteContent', () => ({ content }: { content: string }) => <Text>{content}</Text>)

describe('PlaceDetails', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const showSnackbar = jest.fn()
  const { mocked } = jest
  mocked(useSnackbar).mockImplementation(() => showSnackbar)

  const places = [
    createPlace({
      id: 1,
      title: 'Test Title',
      location: createLocation({
        name: 'Test Title',
        address: 'Test Address 1',
        postcode: '12345',
        town: 'Test Town',
        latitude: 30,
        longitude: 30,
      }),
      contacts: [createContact()],
      organization: createOrganization({ name: 'Tür an Tür' }),
      barrierFree: true,
    }),
    createPlace({ id: 2, contacts: [], barrierFree: false }),
    createPlace({ id: 3, barrierFree: null }),
  ]
  const language = 'de'
  const distance = 3.1

  it('should render place information', async () => {
    const place = places[0]!
    const { getByLabelText, getByText } = await renderWithTheme(
      <PlaceDetails place={place} language={language} distance={distance} onFocus={jest.fn()} />,
    )

    expect(getByLabelText(`${place.title} - ${place.category.name}`)).toBeTruthy()
    expect(getByText(place.category!.name!)).toBeTruthy()
    expect(getByText('places:distance 3.1')).toBeTruthy()
    expect(getByText(place.location.address)).toBeTruthy()
    expect(getByText(`${place.location.postcode} ${place.location.town}`)).toBeTruthy()
    expect(getByText('common:labels.description')).toBeTruthy()
    expect(getByText(place.content)).toBeTruthy()

    await fireEvent.press(getByText('common:contacts.title'))
    const contact = place.contacts[0]!
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByText('common:contacts.website')).toBeTruthy()
    expect(getByText(contact.phoneNumber!)).toBeTruthy()
    expect(getByText(contact.email!)).toBeTruthy()
  })

  it('should not render distance if there is none', async () => {
    const place = places[0]!
    const { queryByText } = await renderWithTheme(
      <PlaceDetails place={place} language={language} distance={null} onFocus={jest.fn()} />,
    )

    expect(queryByText('places:distance', { exact: false })).toBeFalsy()
  })

  it('should not render contact information if there is none', async () => {
    const placeWithoutContactInformation = places[1]!

    const { queryByText } = await renderWithTheme(
      <PlaceDetails
        onFocus={jest.fn()}
        place={placeWithoutContactInformation}
        language={language}
        distance={distance}
      />,
    )

    expect(queryByText('common:contacts.title')).toBeFalsy()
  })

  it('should open external maps app on icon click', async () => {
    const place = places[0]!
    const { getByLabelText } = await renderWithTheme(
      <PlaceDetails onFocus={jest.fn()} place={place} language={language} distance={distance} />,
    )

    await fireEvent.press(getByLabelText('common:actions.openExternal'))
    const externalMapsUrl = 'maps:30,30?q=Test Title, Test Address 1, 12345 Test Town'
    await waitFor(() => expect(mockOpenExternalUrl).toHaveBeenCalledWith(externalMapsUrl))
  })

  it('should copy address to clipboard', async () => {
    const place = places[0]!
    const { getByText } = await renderWithTheme(
      <PlaceDetails onFocus={jest.fn()} place={place} language={language} distance={distance} />,
    )

    await fireEvent.press(getByText(place.location.address))
    expect(Clipboard.setString).toHaveBeenCalledWith('Test Address 1, 12345 Test Town')
    expect(showSnackbar).toHaveBeenCalledWith({ text: 'common:state.copied' })
  })

  it('should show accessibility information for accessible PLACE', async () => {
    const accessiblePlace = places[0]!
    const { getByText } = await renderWithTheme(
      <PlaceDetails onFocus={jest.fn()} place={accessiblePlace} language={language} distance={distance} />,
    )
    expect(getByText('places:accessible')).toBeTruthy()
  })

  it('should show accessibility information for not accessible PLACE', async () => {
    const notAccessiblePlace = places[1]!
    const { getByText } = await renderWithTheme(
      <PlaceDetails onFocus={jest.fn()} place={notAccessiblePlace} language={language} distance={distance} />,
    )
    expect(getByText('places:notAccessible')).toBeTruthy()
  })

  it('should not show accessibility information for PLACE with unknown accessibility', async () => {
    const unknownAccessiblePlace = places[2]!
    const { queryByText } = await renderWithTheme(
      <PlaceDetails onFocus={jest.fn()} place={unknownAccessiblePlace} language={language} distance={distance} />,
    )
    expect(queryByText('places:accessible')).toBeFalsy()
    expect(queryByText('places:notAccessible')).toBeFalsy()
  })

  it('should show the PLACE organization if there is one', async () => {
    const place = places[0]!
    const { getByText } = await renderWithTheme(
      <PlaceDetails onFocus={jest.fn()} place={place} language={language} distance={distance} />,
    )
    expect(getByText('Tür an Tür')).toBeTruthy()
  })
})
