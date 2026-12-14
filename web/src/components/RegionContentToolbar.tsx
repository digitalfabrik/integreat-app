import Stack from '@mui/material/Stack'
import React, { ReactElement } from 'react'

import { RATING_NEGATIVE, RATING_POSITIVE } from 'shared'

import { TOOLBAR_ELEMENT_ID } from '../constants/layout'
import useUpdateDimensions from '../hooks/useUpdateDimensions'
import FeedbackToolbarItem from './FeedbackToolbarItem'

const RegionContentToolbar = (): ReactElement => {
  useUpdateDimensions()

  return (
    <Stack id={TOOLBAR_ELEMENT_ID}>
      <FeedbackToolbarItem key='positive' rating={RATING_POSITIVE} />
      <FeedbackToolbarItem key='negative' rating={RATING_NEGATIVE} />
    </Stack>
  )
}
export default RegionContentToolbar
