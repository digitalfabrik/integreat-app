import React, { ReactElement, useContext } from 'react'
import { Trans } from 'react-i18next'

import { FEEDBACK_ROUTE, LanguagesRouteType } from 'shared'
import { FeedbackType } from 'shared/api'

import { NavigationProps } from '../constants/NavigationTypes'
import { AppContext } from '../contexts/AppContext'
import Link from './Link'
import Text from './base/Text'

type LanguageNotAvailableMessageProps = {
  navigation: NavigationProps<LanguagesRouteType>
  routeType: FeedbackType | null
  slug?: string
  close: () => void
}

const LanguageNotAvailableMessage = ({
  navigation,
  routeType,
  slug,
  close,
}: LanguageNotAvailableMessageProps): ReactElement => {
  const { languageCode, regionCode } = useContext(AppContext)

  const navigateToFeedback = () => {
    close()
    navigation.navigate(FEEDBACK_ROUTE, {
      routeType,
      language: languageCode,
      regionCode,
      slug,
      rating: 'negative',
    })
  }

  return (
    <Text>
      <Trans
        ns='languages'
        i18nKey={$ => $.languages.error.notFound.description}
        components={{ Link: <Link onPress={navigateToFeedback} /> }}
      />
    </Text>
  )
}

export default LanguageNotAvailableMessage
