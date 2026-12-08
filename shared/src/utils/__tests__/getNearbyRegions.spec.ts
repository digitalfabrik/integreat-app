import { createRegion } from '../../testing/index.ts'
import getNearbyRegions from '../getNearbyRegions.ts'

describe('getNearbyRegions', () => {
  const createRegionAt = (
    longitude: number,
    latitude: number,
    aliases: { [name: string]: { longitude: number; latitude: number } } | null,
  ) => createRegion({ longitude, latitude, aliases })

  const longitude = 10.892578
  const latitude = 48.369696

  const exactRegion = createRegionAt(longitude, latitude, null)
  const closeAliasRegion = createRegionAt(0, 0, { alias: { longitude: longitude - 0.005, latitude } })
  const closeRegion = createRegionAt(longitude - 0.01, latitude, null)
  const stillCloseRegion = createRegionAt(longitude - 0.02, latitude, null)
  const outsideThresholdRegion1 = createRegionAt(12.097392, 49.017834, null)
  const outsideThresholdRegion2 = createRegionAt(0, 0, null)

  it('should return first nearby regions sorted by distance', () => {
    const regions = [
      closeRegion,
      exactRegion,
      outsideThresholdRegion1,
      stillCloseRegion,
      closeAliasRegion,
      outsideThresholdRegion2,
    ]
    expect(getNearbyRegions([longitude, latitude], regions)).toEqual([exactRegion, closeAliasRegion, closeRegion])
  })

  it('should not return regions outside of distance threshold', () => {
    const regions = [outsideThresholdRegion1, stillCloseRegion, closeAliasRegion, outsideThresholdRegion2]
    expect(getNearbyRegions([longitude, latitude], regions)).toEqual([closeAliasRegion, stillCloseRegion])
  })
})
