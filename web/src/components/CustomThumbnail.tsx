import { styled } from '@mui/material/styles'
import React, { ReactElement } from 'react'

const ThumbnailWrapper = styled('div')(({ theme }) => ({
  position: 'relative',
  height: 'clamp(120px, 14vh, 160px)',
  width: 'fit-content',
  flexShrink: 0,
  borderRadius: 8,
  overflow: 'hidden',

  [theme.breakpoints.down('md')]: {
    order: 1,
    marginTop: 12,
  },
}))

const Thumbnail = styled('img')({
  position: 'relative',
  height: '100%',
  width: '100%',
  objectFit: 'contain',
})

const WhiteBackground = styled('div')({
  position: 'absolute',
  height: '100%',
  width: '100%',
  backgroundColor: '#fff',
})

type CustomThumbnailProps = {
  src: string
}

const CustomThumbnail = ({ src }: CustomThumbnailProps): ReactElement => (
  <ThumbnailWrapper>
    <WhiteBackground />
    <Thumbnail alt='' src={src} />
  </ThumbnailWrapper>
)

export default CustomThumbnail
