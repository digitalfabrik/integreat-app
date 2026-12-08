import { styled } from '@mui/material/styles'

// display: contents keeps the children in the parent layout, e.g. for the sticky header
const PrintHidden = styled('div')({
  display: 'contents',
  '@media print': {
    display: 'none',
  },
})

export default PrintHidden
