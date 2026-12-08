import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Divider, TouchableRipple } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import { weekdays } from 'shared'
import { OpeningHoursModel } from 'shared/api'

import { contentDirection } from '../constants/contentDirection'
import useOpenExternalUrl from '../utils/openExternalUrl'
import Accordion from './Accordion'
import HoursList from './HoursList'
import Icon from './base/Icon'
import Text from './base/Text'

const TitleContainer = styled.View<{ language: string }>(({ language }) => ({
  flexDirection: contentDirection(language),
  justifyContent: 'space-between',
  width: '99%',
}))

const StyledDivider = styled(Divider)({
  marginVertical: 20,
  marginHorizontal: 0,
})

type OpeningHoursTitleProps = {
  isCurrentlyOpen: boolean
  label?: string
  language: string
}

const OpeningHoursTitle = ({ isCurrentlyOpen, label, language }: OpeningHoursTitleProps) => {
  const { t } = useTranslation()
  const theme = useTheme()
  return (
    <TitleContainer language={language}>
      <Text variant='h5'>{t($ => $.places.hours.title)}</Text>
      <Text
        variant='h6'
        style={{
          color: isCurrentlyOpen ? theme.colors.success : theme.colors.error,
          alignSelf: 'center',
          ...(contentDirection(language) === 'row-reverse' ? { paddingLeft: 12 } : { paddingRight: 12 }),
        }}>
        {label ?? t($ => $.places.hours[isCurrentlyOpen ? 'open' : 'closed'])}
      </Text>
    </TitleContainer>
  )
}

type OpeningHoursProps = {
  isCurrentlyOpen: boolean
  language: string
  openingHours: OpeningHoursModel[] | null
  isTemporarilyClosed: boolean
  appointmentUrl: string | null
}

const OpeningHours = ({
  isCurrentlyOpen,
  language,
  openingHours,
  isTemporarilyClosed,
  appointmentUrl,
}: OpeningHoursProps): ReactElement | null => {
  const { t } = useTranslation()
  const openExternalUrl = useOpenExternalUrl()
  const theme = useTheme()
  const appointmentOnly = !openingHours && !!appointmentUrl

  const AppointmentLink = appointmentUrl ? (
    <TouchableRipple
      onPress={() => openExternalUrl(appointmentUrl)}
      role='link'
      style={{
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
        paddingTop: 4,
      }}>
      <>
        <Text variant='body1' style={{ color: theme.colors.primary, textDecorationLine: 'underline' }}>
          {t($ => $.places.hours.appointment.make.title)}
        </Text>
        <Icon color={theme.colors.primary} size={16} source='open-in-new' />
      </>
    </TouchableRipple>
  ) : null

  if (isTemporarilyClosed || appointmentOnly) {
    return (
      <>
        <OpeningHoursTitle
          isCurrentlyOpen={isCurrentlyOpen}
          label={t($ => (isTemporarilyClosed ? $.places.hours.temporarilyClosed : $.places.hours.appointment.required))}
          language={language}
        />
        {AppointmentLink}
        <StyledDivider />
      </>
    )
  }

  if (openingHours?.length !== weekdays.length) {
    return null
  }

  return (
    <>
      <Accordion
        headerContent={<OpeningHoursTitle isCurrentlyOpen={isCurrentlyOpen} language={language} />}
        initialCollapsed>
        <HoursList hours={openingHours} appointmentUrl={appointmentUrl} />
      </Accordion>
      {AppointmentLink}
      <StyledDivider />
    </>
  )
}

export default OpeningHours
