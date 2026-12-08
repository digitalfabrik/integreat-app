import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import styled, { useTheme } from 'styled-components/native'

import { getNearbyRegions } from 'shared'
import { RegionModel } from 'shared/api'

import useUserLocation from '../hooks/useUserLocation'
import RegionEntry from './RegionEntry'
import Icon from './base/Icon'
import IconButton from './base/IconButton'
import Text from './base/Text'

const NearbyMessageContainer = styled.View({
  padding: 7,
  flexDirection: 'row',
  justifyContent: 'space-between',
})
const RetryButtonContainer = styled.View({
  flexDirection: 'column',
  height: 46,
})

type NearbyRegionsProps = {
  regions: RegionModel[]
  navigateToDashboard: (region: RegionModel) => void
  filterText: string
}

const NearbyRegions = ({ regions, navigateToDashboard, filterText }: NearbyRegionsProps): ReactElement => {
  const { status, userLocation, message, refreshPermissionAndLocation } = useUserLocation({
    requestPermissionInitially: false,
  })
  const { t } = useTranslation()
  const theme = useTheme()

  if (!userLocation) {
    return (
      <NearbyMessageContainer>
        <Text variant='body2' style={{ paddingTop: 16 }}>
          {t($ => $.userLocation[message])}
        </Text>
        <RetryButtonContainer>
          {status !== 'loading' && (
            <IconButton
              icon={<Icon color={theme.colors.onSurfaceVariant} source='refresh' />}
              onPress={refreshPermissionAndLocation}
              accessibilityLabel={t($ => $.regions.nearby.refresh)}
            />
          )}
        </RetryButtonContainer>
      </NearbyMessageContainer>
    )
  }

  const nearbyRegions = getNearbyRegions(
    userLocation,
    regions.filter(region => region.live),
  )

  if (nearbyRegions.length === 0) {
    return (
      <NearbyMessageContainer>
        <Text variant='body2' style={{ paddingTop: 16 }}>
          {t($ => $.regions.nearby.nothingFound)}
        </Text>
      </NearbyMessageContainer>
    )
  }

  return (
    <>
      {nearbyRegions.map(region => (
        <RegionEntry key={region.code} region={region} query={filterText} navigateToDashboard={navigateToDashboard} />
      ))}
    </>
  )
}

export default NearbyRegions
