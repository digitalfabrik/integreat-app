import { TFunction } from 'i18next'
import React, { ReactElement, useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from 'react-native-paper'
import styled from 'styled-components/native'

import { NonNullableRouteInformationType, REGIONS_ROUTE } from 'shared'
import { ErrorCode, ErrorCodes } from 'shared/api'

import { AppContext } from '../contexts/AppContext'
import useNavigate from '../hooks/useNavigate'
import Icon from './base/Icon'
import Text from './base/Text'

const Container = styled.View({
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: '15%',
  gap: 16,
})

const getErrorIcon = (errorCode: ErrorCode) => {
  switch (errorCode) {
    case ErrorCodes.NetworkConnectionFailed:
      return 'wifi-off'
    case ErrorCodes.UnknownError:
      return 'alert-outline'
    default:
      return 'emoticon-sad-outline'
  }
}

export const getErrorMessage = (errorCode: ErrorCode, t: TFunction): string => {
  switch (errorCode) {
    case ErrorCodes.RegionUnavailable:
      return t($ => $.regions.notFound)
    case ErrorCodes.LanguageUnavailable:
      return t($ => $.languages.error.notFound.title)
    default:
      return t($ => $.error[errorCode])
  }
}

export type FailureProps = {
  code: ErrorCode
  retry: (() => void) | null
  goTo?: NonNullableRouteInformationType | (() => void)
  goToLabel?: string
}

const Failure = ({ code, retry, goTo, goToLabel }: FailureProps): ReactElement => {
  const { navigateTo, navigation } = useNavigate()
  const { languageCode } = useContext(AppContext)
  const { t } = useTranslation()

  const goToAction = goTo ?? (navigation.canGoBack() ? navigation.goBack : { route: REGIONS_ROUTE, languageCode })

  return (
    <Container>
      <Icon size={160} source={getErrorIcon(code)} />
      <Text role='alert' style={{ paddingHorizontal: 24 }}>
        {getErrorMessage(code, t)}
      </Text>
      {retry && (
        <Button mode='contained' onPress={retry}>
          {t($ => $.error.tryAgain)}
        </Button>
      )}
      <Button onPress={typeof goToAction === 'function' ? goToAction : () => navigateTo(goToAction)} mode='outlined'>
        {goToLabel ?? t($ => $.common.actions.back)}
      </Button>
    </Container>
  )
}

export default Failure
