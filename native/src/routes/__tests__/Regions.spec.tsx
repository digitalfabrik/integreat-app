import { fireEvent, RenderResult } from '@testing-library/react-native'
import React from 'react'

import { SUGGEST_TO_REGION_ROUTE, RegionsRouteType } from 'shared'
import { createRegion } from 'shared/testing'

import buildConfig from '../../constants/buildConfig'
import useLoadRegions from '../../hooks/useLoadRegions'
import createNavigationScreenPropMock from '../../testing/createNavigationPropMock'
import render from '../../testing/render'
import Regions from '../Regions'

jest.mock('../../components/NearbyRegions', () => {
  const { Text } = require('react-native-paper')
  return () => <Text>NearbyRegions</Text>
})
jest.mock('styled-components')
jest.mock('../../hooks/useLoadRegions')

describe('Regions', () => {
  const { mocked } = jest
  const regions = [
    createRegion({ code: 'augsburg', name: 'Stadt Augsburg' }),
    createRegion({ code: 'oldtown', name: 'Oldtown', live: false }),
    createRegion({ code: 'region', name: 'Region' }),
    createRegion({ code: 'otherRegion', name: 'Other region' }),
    createRegion({ code: 'nonlive', name: 'Notlive', live: false }),
    createRegion({ code: 'yetanotherregion', name: 'Yet another region' }),
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    mocked(useLoadRegions).mockImplementation(() => ({
      data: regions,
      error: null,
      refresh: jest.fn(),
      loading: false,
      setData: jest.fn(),
    }))
  })

  const navigation = createNavigationScreenPropMock<RegionsRouteType>()

  const mockedBuildConfig = mocked(buildConfig)
  const mockBuildConfig = (suggestToRegion: boolean) => {
    const previous = buildConfig()
    mockedBuildConfig.mockImplementation(() => ({
      ...previous,
      featureFlags: {
        ...previous.featureFlags,
        suggestToRegion: suggestToRegion ? { template: 'test', icon: 'icon.svg' } : null,
      },
    }))
  }

  const renderRegions = (): Promise<RenderResult> => render(<Regions navigation={navigation} />)

  it('should show live regions', async () => {
    const { getByText, queryByText } = await renderRegions()

    expect(getByText('NearbyRegions')).toBeTruthy()

    expect(getByText('Stadt Augsburg')).toBeTruthy()
    expect(getByText('Region')).toBeTruthy()
    expect(getByText('Other region')).toBeTruthy()
    expect(getByText('Yet another region')).toBeTruthy()

    expect(queryByText('Notlive')).toBeFalsy()
    expect(queryByText('Oldtown')).toBeFalsy()
  })

  it('should show footer if enabled', async () => {
    mockBuildConfig(true)
    const { getByText } = await renderRegions()
    expect(getByText('suggestToRegion:regionNotFoundCta')).toBeTruthy()
    expect(getByText('suggestToRegion:title Integreat')).toBeTruthy()
  })

  it('should not show footer if disabled', async () => {
    mockBuildConfig(false)
    const { queryByText } = await renderRegions()
    expect(queryByText('suggestToRegion:regionNotFoundCta')).toBeNull()
  })

  it('should navigate to suggestToRegion page on button click', async () => {
    mockBuildConfig(true)
    const { getByText } = await renderRegions()
    const button = getByText('suggestToRegion:title Integreat')
    await fireEvent.press(button)
    expect(navigation.navigate).toHaveBeenCalledWith(SUGGEST_TO_REGION_ROUTE)
  })
})
