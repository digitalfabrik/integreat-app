import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import styled, { useTheme } from 'styled-components/native'

import { Rating, RATING_NEGATIVE, RATING_POSITIVE } from 'shared'

import Icon from './base/Icon'
import ToggleButton from './base/ToggleButton'

const Container = styled.View({
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  marginVertical: 12,
  marginHorizontal: 0,
})

const Spacing = styled.View({
  padding: 10,
})

type FeedbackButtonsProps = {
  rating: Rating | null
  setRating: (rating: Rating | null) => void
}

const FeedbackButtons = ({ rating, setRating }: FeedbackButtonsProps): ReactElement => {
  const { t } = useTranslation()
  const theme = useTheme()
  const iconColor = (value: Rating) => (value === rating ? theme.colors.onPrimary : theme.colors.onSurface)

  return (
    <Container>
      <ToggleButton
        text={t($ => $.feedback.rating.useful)}
        onPress={() => setRating(rating !== RATING_POSITIVE ? RATING_POSITIVE : null)}
        icon={<Icon size={32} color={iconColor(RATING_POSITIVE)} source='emoticon-happy-outline' />}
        active={rating === RATING_POSITIVE}
      />
      <Spacing />
      <ToggleButton
        text={t($ => $.feedback.rating.notUseful)}
        onPress={() => setRating(rating !== RATING_NEGATIVE ? RATING_NEGATIVE : null)}
        icon={<Icon size={32} color={iconColor(RATING_NEGATIVE)} source='emoticon-sad-outline' />}
        active={rating === RATING_NEGATIVE}
      />
    </Container>
  )
}

export default FeedbackButtons
