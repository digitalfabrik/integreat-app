import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn'
import Backdrop from '@mui/material/Backdrop'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import { styled } from '@mui/material/styles'
import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { MAIN_ELEMENT_ID } from '../constants/layout'

const StyledButton = styled(Button)`
  position: fixed;
  left: 16px;
  top: -100px;
  gap: 8px;
  background-color: ${props => props.theme.palette.background.paper};
  z-index: 10000;
  transition: top 0.2s;

  :focus {
    top: 20px;
    outline: 2px solid ${props => props.theme.palette.primary.main} !important;
  }
`

const SkipToContent = (): ReactElement => {
  const { t } = useTranslation()
  const [backdropOpen, setBackdropOpen] = useState(false)

  return (
    <>
      <Backdrop open={backdropOpen} style={{ zIndex: 9999 }} />
      <StyledButton
        disableFocusRipple
        href={`#${MAIN_ELEMENT_ID}`}
        sx={{ displayPrint: 'none' }}
        onFocus={() => setBackdropOpen(true)}
        onBlur={() => setBackdropOpen(false)}>
        {t($ => $.common.a11y.skipToContent)}
        <Chip label='ENTER' color='primary' icon={<KeyboardReturnIcon />} size='small' />
      </StyledButton>
    </>
  )
}

export default SkipToContent
