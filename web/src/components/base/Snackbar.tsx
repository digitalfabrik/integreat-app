import Alert, { alertClasses, AlertColor } from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Portal from '@mui/material/Portal'
import MUISnackbar from '@mui/material/Snackbar'
import { styled } from '@mui/material/styles'
import React, { ReactElement, ReactNode } from 'react'

import { SNACKBAR_AUTO_HIDE_DURATION } from 'shared'

import useDimensions, { Dimensions } from '../../hooks/useDimensions'

const StyledMuiSnackbar = styled(MUISnackbar)<{ dimensions: Dimensions }>(({ dimensions }) => ({
  marginBottom: dimensions.bottomNavigationHeight,
}))

const StyledAlert = styled(Alert)({
  display: 'flex',
  alignItems: 'center',

  [`& .${alertClasses.action}`]: {
    padding: '0 8px',
  },
})

export type SnackbarProps = {
  open: boolean
  onClose?: () => void
  severity: AlertColor
  title?: string
  message: string
  action?: ReactNode
  children?: ReactNode
}

const Snackbar = ({ open, onClose, severity, message, title, action, children }: SnackbarProps): ReactElement => {
  const dimensions = useDimensions()
  return (
    <Portal>
      <StyledMuiSnackbar
        dimensions={dimensions}
        open={open}
        onClose={onClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        autoHideDuration={severity === 'success' ? SNACKBAR_AUTO_HIDE_DURATION : null}>
        <StyledAlert
          severity={severity}
          onClose={onClose}
          role={severity === 'error' ? 'alert' : 'status'}
          variant={severity === 'error' ? 'filled' : 'standard'}
          action={action}>
          {!!title && <AlertTitle>{title}</AlertTitle>}
          {message}
          {children}
        </StyledAlert>
      </StyledMuiSnackbar>
    </Portal>
  )
}

export default Snackbar
