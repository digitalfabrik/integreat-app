import shouldForwardProp from '@emotion/is-prop-valid'
import Stack from '@mui/material/Stack'
import { alpha, styled } from '@mui/material/styles'

const StatusBox = styled(Stack, { shouldForwardProp })<{ error: boolean }>(({ theme, error }) => ({
  gap: 12,
  padding: 24,
  borderRadius: 8,
  border: `1px solid ${error ? alpha(theme.palette.error.main, theme.palette.action.disabledOpacity) : theme.palette.divider}`,
  backgroundColor: error
    ? alpha(theme.palette.error.main, theme.palette.action.hoverOpacity)
    : alpha(theme.palette.background.accent, theme.palette.action.disabledOpacity),
}))

export default StatusBox
