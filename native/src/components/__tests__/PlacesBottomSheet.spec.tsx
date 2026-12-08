import { fireEvent } from '@testing-library/react-native'
import React, { FC, ReactNode } from 'react'
import { Text } from 'react-native'

import { createPlace, createPlaceCategory } from 'shared/testing'

import TestingAppContext from '../../testing/TestingAppContext'
import renderWithTheme from '../../testing/render'
import PlacesBottomSheet from '../PlacesBottomSheet'

jest.mock('../../components/RemoteContent', () => ({ content }: { content: string }) => <Text>{content}</Text>)
jest.mock('styled-components')
jest.mock('@gorhom/bottom-sheet', () => {
  const { createElement, Fragment } = jest.requireActual('react')
  return {
    ...jest.requireActual('@gorhom/bottom-sheet/mock'),
    __esModule: true,
    default: ({ handleComponent, children }: { handleComponent?: FC; children?: ReactNode }) =>
      createElement(Fragment, null, handleComponent && createElement(handleComponent), children),
  }
})

describe('PlacesBottomSheet', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const place0 = createPlace({ id: 1 })
  const place1 = createPlace({ id: 2 })
  const place2 = createPlace({ id: 3, category: createPlaceCategory({ id: 6, name: 'Dienstleistung' }) })
  const places = [place0, place1, place2]
  const deselectAll = jest.fn()
  const selectPlace = jest.fn()

  const renderPlaces = ({ slug = undefined }: { slug?: string; multiPlace?: number; placeCategoryId?: number }) => {
    const place = places.find(it => it.slug === slug)
    return renderWithTheme(
      <TestingAppContext>
        <PlacesBottomSheet
          title={place?.title}
          refresh={() => undefined}
          slug={slug}
          place={place}
          places={places}
          snapPoints={[]}
          snapPointIndex={0}
          userLocation={null}
          setSnapPointIndex={jest.fn()}
          deselectAll={deselectAll}
          selectPlace={selectPlace}
          isFullscreen={false}
        />
      </TestingAppContext>,
    )
  }

  it('should show failure if place is not found', async () => {
    const { queryByText, getByText } = await renderPlaces({ slug: 'invalid' })

    expect(getByText('error:pageNotFound')).toBeTruthy()
    expect(queryByText(place0.title)).toBeFalsy()
    expect(queryByText(place1.title)).toBeFalsy()
    expect(queryByText(place2.title)).toBeFalsy()

    await fireEvent.press(getByText('common:actions.back'))

    expect(deselectAll).toHaveBeenCalledTimes(1)
  })

  it('should show list', async () => {
    const { getByText } = await renderPlaces({})

    expect(getByText(place0.title)).toBeTruthy()
    expect(getByText(place1.title)).toBeTruthy()
    expect(getByText(place2.title)).toBeTruthy()

    await fireEvent.press(getByText(place1.title))
    expect(selectPlace).toHaveBeenCalledTimes(1)
    expect(selectPlace).toHaveBeenCalledWith(place1)
  })

  it('should show place', async () => {
    const { getByText, queryByText } = await renderPlaces({ slug: place2.slug })

    expect(getByText(place2.title)).toBeTruthy()
    expect(getByText(place2.category.name)).toBeTruthy()
    expect(getByText(place2.content)).toBeTruthy()
    expect(getByText(place2.category.name)).toBeTruthy()
    expect(queryByText(place0.title)).toBeFalsy()
    expect(queryByText(place1.title)).toBeFalsy()
  })
})
