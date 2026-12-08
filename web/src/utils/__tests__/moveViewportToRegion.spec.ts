import { createRegion } from 'shared/testing'

import moveViewportToRegion from '../moveViewportToRegion'

describe('moveMapViewportToRegion', () => {
  const region = createRegion()

  it('should move map viewport to region', () => {
    expect(moveViewportToRegion(region, undefined)).toMatchSnapshot()
  })

  it('should set zoom', () => {
    expect(moveViewportToRegion(region, 13).zoom).toBe(13)
  })
})
