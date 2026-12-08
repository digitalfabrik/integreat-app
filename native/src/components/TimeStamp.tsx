import { DateTime } from 'luxon'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import styled, { useTheme } from 'styled-components/native'

import { contentDirection } from '../constants/contentDirection'
import Text from './base/Text'

const DirectionContainer = styled.View<{ language: string }>(({ language }) => ({
  display: 'flex',
  flexDirection: contentDirection(language),
}))

type TimeStampProps = {
  lastUpdate: DateTime
  showText?: boolean
  format?: string
}

export const TimeStamp = ({ lastUpdate, showText = true, format = 'DDD' }: TimeStampProps): ReactElement => {
  const { i18n, t } = useTranslation()
  const theme = useTheme()
  const styles = StyleSheet.create({
    timeStampText: {
      color: theme.colors.onSurfaceVariant,
    },
  })

  const formattedDate = lastUpdate.setLocale(i18n.language).toFormat(format)

  return (
    <DirectionContainer language={i18n.language}>
      <Text variant='caption' style={styles.timeStampText}>
        {showText ? t($ => $.common.state.updatedAt, { date: formattedDate }) : formattedDate}
      </Text>
    </DirectionContainer>
  )
}

export default TimeStamp
