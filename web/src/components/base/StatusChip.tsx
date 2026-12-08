import Chip from '@mui/material/Chip'
import { alpha, styled } from '@mui/material/styles'

const StatusChip = styled(Chip)<{ color: 'success' | 'warning' | 'error' }>(({ theme, color }) => ({
  fontWeight: 500,
  color: theme.palette[color].main,
  backgroundColor: alpha(theme.palette[color].main, theme.palette.action.focusOpacity),
}))

export default StatusChip
