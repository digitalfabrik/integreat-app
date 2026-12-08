import React from 'react'

import { renderAllRoutes } from '../../testing/render'
import RegionContentToolbar from '../RegionContentToolbar'

describe('RegionContentToolbar', () => {
  it('should show feedback items', () => {
    const { getByText } = renderAllRoutes('/augsburg/de', {
      RegionContentElement: <RegionContentToolbar />,
    })
    expect(getByText('feedback:rating.useful')).toBeTruthy()
    expect(getByText('feedback:rating.notUseful')).toBeTruthy()
  })
})
