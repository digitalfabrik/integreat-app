import {
  Camera,
  CameraRef,
  NativeUserLocation,
  GeoJSONSource,
  Layer,
  type LngLat,
  type LngLatBounds,
  Map as MapLibreMapView,
  MapRef,
  type PressEvent,
  type PressEventWithFeatures,
  TrackUserLocation,
} from '@maplibre/maplibre-react-native'
import type { BBox } from 'geojson'
import React, { ReactElement, type Ref, useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NativeSyntheticEvent, type ViewInstance } from 'react-native'
import styled, { useTheme } from 'styled-components/native'

import {
  animationDuration,
  clusterClickZoomFactor,
  clusterLayerId,
  defaultViewportConfig,
  isMultiPlace,
  LocationStateType,
  LocationType,
  mapConfig,
  MapFeature,
  mapSources,
  normalDetailZoom,
  featureLayerIds,
} from 'shared'

import usePreviousProp from '../hooks/usePreviousProp'
import { conditionalA11yProps } from '../utils/helpers'
import MapZoomControls from './MapZoomControls'
import MapAttribution from './MapsAttribution'
import Icon from './base/Icon'
import IconButton from './base/IconButton'

const OuterWrapper = styled.View({
  flex: 1,
  position: 'relative',
})

const MapContainer = styled.View({
  flex: 1,
  flexDirection: 'row',
  justifyContent: 'center',
})

const StyledMap = styled(MapLibreMapView)({
  width: '100%',
})

const ControlsContainer = styled.View<{ bottomSheetHeight: number }>(({ bottomSheetHeight }) => ({
  position: 'absolute',
  right: 0,
  bottom: bottomSheetHeight,
  gap: 8,
  padding: 16,
  alignItems: 'center',
}))

const LocationButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: theme.colors.secondary,
  width: 48,
  height: 48,
  borderRadius: 24,
}))

const OverlayContainer = styled.View({
  flexDirection: 'row',
  flexWrap: 'wrap',
  position: 'absolute',
  top: 24,
  left: 8,
  right: 8,
  rowGap: 8,
})

type MapViewProps = {
  boundingBox: BBox
  features: MapFeature[]
  selectedFeature: MapFeature | null
  userLocation: LocationType | null
  refreshPermissionAndLocation: () => Promise<LocationStateType | null>
  selectFeature: (feature: MapFeature | null) => void
  bottomSheetHeight: number
  bottomSheetMidHeight: number
  bottomSheetFullscreen: boolean
  zoom: number | undefined
  overlay?: ReactElement
  zoomRef?: Ref<ViewInstance>
}

const MapView = ({
  boundingBox,
  features,
  selectedFeature,
  userLocation,
  refreshPermissionAndLocation,
  selectFeature,
  overlay,
  bottomSheetHeight,
  bottomSheetMidHeight,
  bottomSheetFullscreen,
  zoom,
  zoomRef,
}: MapViewProps): ReactElement => {
  const mapRef = useRef<MapRef>(null)
  const cameraRef = useRef<CameraRef>(null)
  const [trackUserLocation, setTrackUserLocation] = useState<TrackUserLocation | null>(null)
  const { t } = useTranslation()
  const theme = useTheme()

  const bounds: LngLatBounds = [boundingBox[0], boundingBox[1], boundingBox[2], boundingBox[3]]

  const coordinates = selectedFeature?.geometry.coordinates
  const defaultZoom = coordinates ? normalDetailZoom : defaultViewportConfig.zoom

  const initialCameraSettings = {
    ...(coordinates !== undefined ? { center: coordinates as LngLat } : { bounds }),
    zoom: zoom ?? defaultZoom,
    padding: { bottom: bottomSheetHeight },
  }

  const moveTo = useCallback(
    (position: LngLat, zoomLevel = normalDetailZoom) => {
      cameraRef.current?.easeTo({
        center: position,
        zoom: zoomLevel,
        duration: animationDuration,
        padding: { bottom: bottomSheetMidHeight },
      })
    },
    [bottomSheetMidHeight],
  )

  const onRequestLocation = useCallback(async () => {
    const newUserLocation = (await refreshPermissionAndLocation())?.userLocation
    if (newUserLocation) {
      moveTo(newUserLocation)
      setTrackUserLocation('default')
    }
  }, [refreshPermissionAndLocation, moveTo])

  usePreviousProp({
    prop: selectedFeature?.id,
    onPropChange: () => selectedFeature && moveTo(selectedFeature.geometry.coordinates as LngLat),
  })

  usePreviousProp({
    prop: bottomSheetHeight,
    onPropChange: (newHeight, oldHeight) =>
      newHeight > oldHeight && selectedFeature && moveTo(selectedFeature.geometry.coordinates as LngLat),
  })

  const zoomOnClusterPress = async (pressedCoordinates: [number, number]) => {
    const clusterCollection = await mapRef.current?.queryRenderedFeatures(pressedCoordinates, {
      layers: [clusterLayerId],
    })
    const feature = clusterCollection?.[0] as MapFeature | undefined
    if (feature && mapRef.current !== null) {
      moveTo(feature.geometry.coordinates as LngLat, (await mapRef.current.getZoom()) + clusterClickZoomFactor)
    }
  }

  const onPress = async (event: NativeSyntheticEvent<PressEvent | PressEventWithFeatures>) => {
    if (mapRef.current === null) {
      return
    }
    const pressedCoordinates = event.nativeEvent.point
    const featureCollection = await mapRef.current.queryRenderedFeatures(pressedCoordinates, {
      layers: featureLayerIds,
    })

    const feature = featureCollection.find((it): it is MapFeature => it.geometry.type === 'Point')
    selectFeature(feature ?? null)

    if (feature && isMultiPlace(feature)) {
      await zoomOnClusterPress(pressedCoordinates)
    }
  }

  const locationPermissionGrantedIcon = trackUserLocation ? 'crosshairs-gps' : 'crosshairs'
  const locationPermissionIcon = userLocation ? locationPermissionGrantedIcon : 'crosshairs-off'

  return (
    <OuterWrapper>
      <MapContainer importantForAccessibility='no' accessibilityElementsHidden>
        <StyledMap
          {...conditionalA11yProps({ hidden: bottomSheetFullscreen })}
          mapStyle={mapConfig.styleJSON}
          onPress={onPress}
          ref={mapRef}
          attribution={false}
          logo={false}>
          {userLocation && <NativeUserLocation />}
          {mapSources(features, selectedFeature, theme.colors.secondary).map(({ layers, ...source }) => (
            <GeoJSONSource key={source.id} {...source}>
              {layers.map(layer => (
                <Layer key={layer.id} {...layer} />
              ))}
            </GeoJSONSource>
          ))}
          <Camera
            onTrackUserLocationChange={event => setTrackUserLocation(event.nativeEvent.trackUserLocation)}
            trackUserLocation={trackUserLocation ?? undefined}
            ref={cameraRef}
            initialViewState={initialCameraSettings}
          />
        </StyledMap>
      </MapContainer>
      <OverlayContainer {...conditionalA11yProps({ hidden: bottomSheetFullscreen })}>{overlay}</OverlayContainer>
      <MapAttribution accessible={bottomSheetFullscreen} />
      <ControlsContainer bottomSheetHeight={bottomSheetHeight}>
        <MapZoomControls mapRef={mapRef} cameraRef={cameraRef} ref={zoomRef} />
        <LocationButton
          {...conditionalA11yProps({ hidden: bottomSheetFullscreen })}
          icon={<Icon color={theme.colors.onSecondary} source={locationPermissionIcon} />}
          onPress={onRequestLocation}
          accessibilityLabel={t($ => $.userLocation.show)}
        />
      </ControlsContainer>
    </OuterWrapper>
  )
}

export default MapView
