import { keyframes } from '@emotion/react'
import { styled } from '@mui/material/styles'
import React, { ReactElement } from 'react'

/** From https://github.com/ConnorAtherton/loaders.css/blob/master/loaders.css */
const lineScaleParty = keyframes`
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(0.5);
  }

  100% {
    transform: scale(1);
  }
`

const Spinner = styled('div')(({ theme }) => ({
  marginTop: 50,
  textAlign: 'center',
  animationName: lineScaleParty,

  '& > div': {
    backgroundColor: theme.palette.text.secondary,
    width: 4,
    height: 35,
    borderRadius: 2,
    margin: 2,
    animationFillMode: 'both',
    display: 'inline-block',
    animationName: lineScaleParty,
    animationIterationCount: 'infinite',
  },

  '& > div:nth-of-type(1)': {
    animationDelay: '0.48s',
    animationDuration: '0.54s',
  },

  '& > div:nth-of-type(2)': {
    animationDelay: '-0.15s',
    animationDuration: '1.15s',
  },

  '& > div:nth-of-type(3)': {
    animationDelay: '-0.04s',
    animationDuration: '0.77s',
  },

  '& > div:nth-of-type(4)': {
    animationDelay: '-0.12s',
    animationDuration: '0.61s',
  },
}))

type LoadingSpinnerProps = {
  className?: string
}

const LoadingSpinner = ({ className }: LoadingSpinnerProps): ReactElement => (
  <Spinner className={className}>
    <div />
    <div />
    <div />
    <div />
  </Spinner>
)

export default LoadingSpinner
