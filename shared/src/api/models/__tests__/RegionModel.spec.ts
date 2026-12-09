import { createRegion } from '../../../testing/index.ts'
import RegionModel from '../RegionModel.ts'

describe('RegionModel', () => {
  const regions = [createRegion({ name: 'Region', code: 'region' })]

  describe('find region name', () => {
    it('should return the region name if the region exists', () => {
      expect(RegionModel.findRegionName(regions, 'region')).toBe('Region')
    })

    it('should return the code if the region does not exist', () => {
      expect(RegionModel.findRegionName(regions, 'not_a_region')).toBe('not_a_region')
    })
  })
})
