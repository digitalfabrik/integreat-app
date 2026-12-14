import MyLocationIcon from '@mui/icons-material/MyLocation'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'

import { getNearbyRegions } from 'shared'
import { RegionModel } from 'shared/api'

import useUserLocation from '../hooks/useUserLocation'
import RegionListGroup from './RegionListGroup'
import { StickyListSubheader } from './base/List'

type NearbyRegionsProps = {
  regions: RegionModel[]
  language: string
  filterText: string
}

const NearbyRegions = ({ regions, language, filterText }: NearbyRegionsProps): ReactElement => {
  const { data: userLocation, refresh } = useUserLocation()
  const { t } = useTranslation()

  const liveRegions = regions.filter(region => region.live)
  const nearbyRegions = userLocation ? getNearbyRegions(userLocation, liveRegions) : []

  if (nearbyRegions.length === 0) {
    return (
      <Stack sx={{ paddingBlock: 1 }}>
        <StickyListSubheader>{t($ => $.userLocation.nearby)}</StickyListSubheader>
        {userLocation ? (
          <ListItemText primary={t($ => $.regions.nearby.nothingFound)} sx={{ paddingInline: 2 }} />
        ) : (
          <ListItemButton onClick={refresh} sx={{ gap: 2 }}>
            <ListItemText primary={t($ => $.userLocation.locationAccessRequired)} />
            <MyLocationIcon color='action' />
          </ListItemButton>
        )}
      </Stack>
    )
  }

  return (
    <RegionListGroup
      title={t($ => $.userLocation.nearby)}
      regions={nearbyRegions}
      languageCode={language}
      filterText={filterText}
    />
  )
}

export default NearbyRegions
