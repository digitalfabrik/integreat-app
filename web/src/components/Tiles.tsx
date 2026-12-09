import { styled } from '@mui/material/styles'
import React, { ReactElement } from 'react'

import { TileModel } from 'shared'

import { TILES_ELEMENT_ID } from '../constants/layout'
import Tile from './Tile'
import H1 from './base/H1'

export const Grid = styled('div')(({ theme }) => ({
  display: 'grid',

  // https://css-tricks.com/intrinsically-responsive-css-grid-with-minmax-and-min/
  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
  gap: '32px 24px',
  justifyItems: 'center',

  [theme.breakpoints.down('md')]: {
    gap: 8,
  },
}))

type TilesProps = {
  title: string
  tiles: TileModel[]
}

const Tiles = ({ title, tiles }: TilesProps): ReactElement => (
  <>
    <H1>{title}</H1>
    <Grid id={TILES_ELEMENT_ID}>
      {tiles.map(tile => (
        <Tile key={tile.path} tile={tile} />
      ))}
    </Grid>
  </>
)

export default Tiles
