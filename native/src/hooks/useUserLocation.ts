import Geolocation, { GeolocationError } from '@react-native-community/geolocation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform } from 'react-native'
import {
  check,
  checkMultiple,
  openSettings,
  PERMISSIONS,
  request,
  requestMultiple,
  RESULTS,
} from 'react-native-permissions'

import { LocationStateType, UnavailableLocationState } from 'shared'

import { log, captureError } from '../utils/sentry'
import useAppStateListener from './useAppStateListener'
import useSnackbar from './useSnackbar'

const locationStateOnError = (error: GeolocationError): UnavailableLocationState => {
  const message = error.code === error.PERMISSION_DENIED ? 'noPermission' : 'timeout'
  return {
    status: 'unavailable',
    message: error.code === error.POSITION_UNAVAILABLE ? 'notAvailable' : message,
    userLocation: null,
  }
}

const getUserLocation = async (): Promise<LocationStateType> =>
  new Promise(resolve => {
    Geolocation.getCurrentPosition(
      position =>
        resolve({
          status: 'ready',
          message: 'ready',
          userLocation: [position.coords.longitude, position.coords.latitude],
        }),
      error => resolve(locationStateOnError(error)),
      { timeout: 30000 },
    )
  })

const locationPermissionIOS = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
const fineLocationPermissionAndroid = PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
const coarseLocationPermissionAndroid = PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION

const getLocationPermissionStatus = async (requestPermission: boolean) => {
  if (Platform.OS === 'ios') {
    const checkOrRequest = requestPermission ? request : check
    return checkOrRequest(locationPermissionIOS)
  }
  const permissions = [fineLocationPermissionAndroid, coarseLocationPermissionAndroid]
  const checkOrRequest = requestPermission ? requestMultiple : checkMultiple
  const statuses = await checkOrRequest(permissions)
  const finePermissionStatus = statuses[fineLocationPermissionAndroid]

  if (finePermissionStatus === RESULTS.GRANTED || finePermissionStatus === RESULTS.LIMITED) {
    return finePermissionStatus
  }
  return statuses[coarseLocationPermissionAndroid]
}

type UseUserLocationProps = {
  requestPermissionInitially: boolean
}

type RequestPermissionAndLocationOptions = {
  showSnackbarIfBlocked?: boolean
  openSettingsIfBlocked?: boolean
  requestPermission?: boolean
}

type UseUserLocationReturn = LocationStateType & {
  refreshPermissionAndLocation: (options?: RequestPermissionAndLocationOptions) => Promise<LocationStateType | null>
}

const initialState: LocationStateType = { status: 'loading', message: 'loading', userLocation: null }

const useUserLocation = ({ requestPermissionInitially }: UseUserLocationProps): UseUserLocationReturn => {
  const [locationState, setLocationState] = useState<LocationStateType>(initialState)
  // Settings are only opened once the permission was already blocked, not right after the user denied the system dialog
  const wasBlockedRef = useRef(false)
  const showSnackbar = useSnackbar()
  const { t } = useTranslation()

  const refreshPermissionAndLocation = useCallback(
    async ({
      showSnackbarIfBlocked = true,
      openSettingsIfBlocked = false,
      requestPermission = true,
    }: RequestPermissionAndLocationOptions = {}): Promise<LocationStateType | null> => {
      setLocationState(previous => ({ ...previous, message: 'loading', status: 'loading' }))

      const locationPermissionStatus = await getLocationPermissionStatus(requestPermission)

      if (requestPermission) {
        log(`Location permission status: ${locationPermissionStatus}`)
      }

      if (locationPermissionStatus === RESULTS.GRANTED) {
        wasBlockedRef.current = false
        const location = await getUserLocation()
        setLocationState(location)
        return location
      }

      setLocationState({ message: 'noPermission', status: 'unavailable', userLocation: null })

      if (requestPermission && locationPermissionStatus === RESULTS.BLOCKED) {
        if (openSettingsIfBlocked && wasBlockedRef.current) {
          await openSettings()
        } else if (showSnackbarIfBlocked) {
          showSnackbar({
            text: t($ => $.userLocation.noPermission),
            action: { label: t($ => $.settings.title), onPress: openSettings },
          })
        }
      }
      if (locationPermissionStatus === RESULTS.BLOCKED) {
        wasBlockedRef.current = true
      }
      return null
    },
    [showSnackbar, t],
  )

  useEffect(() => {
    refreshPermissionAndLocation({ requestPermission: requestPermissionInitially, showSnackbarIfBlocked: false }).catch(
      captureError,
    )
  }, [refreshPermissionAndLocation, requestPermissionInitially])

  // Re-check permissions when returning from settings
  useAppStateListener(appState => {
    if (appState === 'active') {
      refreshPermissionAndLocation({ requestPermission: false, showSnackbarIfBlocked: false }).catch(captureError)
    }
  })

  return {
    ...locationState,
    refreshPermissionAndLocation,
  }
}

export default useUserLocation
