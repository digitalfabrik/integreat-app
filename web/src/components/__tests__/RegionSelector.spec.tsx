import { fireEvent, Matcher } from '@testing-library/react'
import React from 'react'

import { createRegion } from 'shared/testing'

import buildConfig from '../../constants/buildConfig'
import { renderWithRouterAndTheme } from '../../testing/render'
import RegionSelector from '../RegionSelector'

jest.mock('stylis')
jest.mock('shared/api', () => ({
  ...jest.requireActual('shared/api'),
  useLoadAsync: jest.fn(() => ({ data: null, error: null })),
}))

describe('RegionSelector', () => {
  const previousConfig = buildConfig()
  let config = previousConfig

  beforeAll(() => {
    config.featureFlags.developerFriendly = false
  })

  afterAll(() => {
    config = previousConfig
  })

  const regions = [
    createRegion({ code: 'augsburg', name: 'Stadt Augsburg', sortingName: 'Augsburg', prefix: 'Stadt' }),
    createRegion({ code: 'oldtown', name: 'Oldtown', live: false }),
    createRegion({ code: 'region', name: 'Region' }),
    createRegion({ code: 'otherRegion', name: 'Other region' }),
    createRegion({ code: 'nonlive', name: 'Notlive', live: false }),
  ]
  const region = regions[0]!

  const changeFilterText = (getByPlaceholderText: (id: Matcher) => HTMLElement, filterText: string) => {
    fireEvent.change(getByPlaceholderText(regions[0]!.sortingName), {
      target: {
        value: filterText,
      },
    })
  }

  it('should render skeleton list while loading', () => {
    const { queryByLabelText, getByRole } = renderWithRouterAndTheme(
      <RegionSelector language='de' regions={regions} loading />,
    )

    expect(getByRole('list')).toBeTruthy()
    regions.filter(region => !region.live).forEach(region => expect(queryByLabelText(region.name)).toBeFalsy())
  })

  it('should show only live regions', () => {
    const { queryByLabelText } = renderWithRouterAndTheme(
      <RegionSelector language='de' regions={regions} loading={false} />,
    )

    regions.filter(region => !region.live).forEach(region => expect(queryByLabelText(region.name)).toBeFalsy())
    regions.filter(region => region.live).forEach(region => expect(queryByLabelText(region.name)).toBeTruthy())
  })

  it('should show live regions matching filter text', () => {
    const { queryByLabelText, getByPlaceholderText } = renderWithRouterAndTheme(
      <RegionSelector language='de' regions={regions} loading={false} />,
    )

    changeFilterText(getByPlaceholderText, region.name.slice(5, 9))

    expect(queryByLabelText(region.name)).toBeTruthy()
    regions.slice(1).forEach(region => expect(queryByLabelText(region.name)).toBeFalsy())
  })

  it('should only show first letter groups if there is no filter text', () => {
    const { getByText, queryByText, getByPlaceholderText } = renderWithRouterAndTheme(
      <RegionSelector language='de' regions={regions} loading={false} />,
    )

    expect(getByText(region.sortCategory)).toBeTruthy()

    changeFilterText(getByPlaceholderText, region.sortingName)

    expect(queryByText(region.sortCategory)).toBeFalsy()
  })

  it('should not show any region if filter text does not match', () => {
    const { queryByLabelText, getByPlaceholderText } = renderWithRouterAndTheme(
      <RegionSelector language='de' regions={regions} loading={false} />,
    )

    changeFilterText(getByPlaceholderText, 'Does not exist')

    regions.forEach(region => expect(queryByLabelText(region.name)).toBeFalsy())
    expect(getByPlaceholderText(regions[0]!.sortingName)).toBeTruthy()
  })

  it('should not show any region if filter text does not match a live region', () => {
    const { queryByLabelText, getByPlaceholderText } = renderWithRouterAndTheme(
      <RegionSelector language='de' regions={regions} loading={false} />,
    )

    changeFilterText(getByPlaceholderText, 'oldtown')

    regions.forEach(region => expect(queryByLabelText(region.name)).toBeFalsy())
  })

  it('should show all non-live regions if filter text is "wirschaffendas"', () => {
    const { queryByLabelText, getByPlaceholderText } = renderWithRouterAndTheme(
      <RegionSelector language='de' regions={regions} loading={false} />,
    )

    changeFilterText(getByPlaceholderText, 'wirschaffendas')

    regions.filter(region => !region.live).forEach(region => expect(queryByLabelText(region.name)).toBeTruthy())
    regions.filter(region => region.live).forEach(region => expect(queryByLabelText(region.name)).toBeFalsy())
  })
})
