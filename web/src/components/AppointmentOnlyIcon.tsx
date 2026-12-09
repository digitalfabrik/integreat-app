import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import React, { ReactElement } from 'react'
import { Trans, useTranslation } from 'react-i18next'

import Link from './base/Link'

const StyledLink = styled(Link)(({ theme }) => ({
  color: theme.palette.text.primary,
}))

type AppointmentOnlyIconProps = {
  appointmentUrl: string | null
}

const AppointmentOnlyIcon = ({ appointmentUrl }: AppointmentOnlyIconProps): ReactElement => {
  const { t } = useTranslation()

  return (
    <Tooltip
      title={
        <Stack>
          <Typography variant='subtitle1'>{t($ => $.places.hours.appointment.required)}</Typography>
          <Typography variant='body2'>
            <Trans
              ns='places'
              i18nKey={$ => $.places.hours.appointment.make.description}
              components={{ Link: appointmentUrl ? <StyledLink to={appointmentUrl} highlighted /> : <span /> }}
            />
          </Typography>
        </Stack>
      }>
      <ErrorOutlineOutlinedIcon fontSize='small' />
    </Tooltip>
  )
}

export default AppointmentOnlyIcon
