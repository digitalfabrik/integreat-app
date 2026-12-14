import { css, SerializedStyles } from '@emotion/react'
import { Theme } from '@mui/material/styles'

import { bottomSheetHandleHeight } from '../../hooks/useDimensions'

const GlobalStyle = ({ theme }: { theme: Theme }): SerializedStyles =>
  css({
    html: {
      backgroundColor: theme.palette.background.accent,
    },

    body: {
      backgroundColor: theme.palette.background.default,
      margin: 0,
      position: 'relative',

      // react-spring-bottom-sheet
      '--rsbs-bg': theme.palette.background.default,

      '& [data-rsbs-header]': {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxSizing: 'border-box',
        minHeight: bottomSheetHandleHeight,
        boxShadow: 'none',
      },

      '& [data-rsbs-header]::before': {
        content: 'none',
      },

      '& [data-rsbs-content]': {
        minHeight: '100%',
        display: 'flex',
      },

      '& [data-rsbs-overlay]': {
        minHeight: bottomSheetHandleHeight,
      },
    },

    // Browsers don't print the dark backgrounds, so the contrast theme's light text would be unreadable on paper
    '@media print': {
      'body *': {
        color: `${theme.palette.common.black} !important`,
      },
    },
  })
export default GlobalStyle
