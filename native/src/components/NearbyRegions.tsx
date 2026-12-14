import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { List as PaperList, ListIconProps } from 'react-native-paper'
import styled from 'styled-components/native'

import { getNearbyRegions } from 'shared'
import { RegionModel } from 'shared/api'

import useUserLocation from '../hooks/useUserLocation'
import RegionEntry from './RegionEntry'
import Text from './base/Text'

const NearbyMessageContainer = styled.View({
  padding: 7,
  flexDirection: 'row',
  justifyContent: 'space-between',
})

const renderLocationIcon = (props: Omit<ListIconProps, 'icon'>) => <PaperList.Icon {...props} icon='crosshairs-gps' />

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

  if (!userLocation) {
    return (
      <PaperList.Item
        title={t($ => $.userLocation[message])}
        titleNumberOfLines={0}
        right={renderLocationIcon}
        onPress={() => refreshPermissionAndLocation({ openSettingsIfBlocked: true })}
        disabled={status === 'loading'}
        role='button'
      />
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
