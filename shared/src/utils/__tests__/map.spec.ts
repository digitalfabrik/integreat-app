import PlaceModel from '../../api/models/PlaceModel.ts'
import { embedInCollection, MapFeature, MapFeatureCollection, featureLayerId } from '../../index.ts'
import { createLocation, createPlace } from '../../testing/index.ts'
import { prepareMapFeature, prepareMapFeatures } from '../map.ts'

describe('geoJson', () => {
  const place1 = createPlace({ id: 1, location: createLocation({ longitude: 30, latitude: 30 }) })
  const place2 = createPlace({ id: 2, location: createLocation({ longitude: 15, latitude: 15 }) })
  const place3 = createPlace({ id: 3, location: createLocation({ longitude: 30 + 0.00001, latitude: 30 - 0.00001 }) })
  const place4 = createPlace({ id: 4, location: createLocation({ longitude: 30, latitude: 30 }) })

  const geoJsonMarkerFeature = (id: number, ...places: PlaceModel[]): MapFeature => ({
    type: 'Feature',
    id,
    geometry: {
      type: 'Point',
      coordinates: places[0]!.location.coordinates,
    },
    properties: {
      places: places.map(place => place.getFeature()),
    },
    layer: {
      id: featureLayerId,
    },
  })

  describe('embedInCollection', () => {
    const expectedGeoJsonFeatureCollection: MapFeatureCollection = {
      features: [geoJsonMarkerFeature(0, place1, place3)],
      type: 'FeatureCollection',
    }

    it('should embed feature to GeoJson', () => {
      expect(embedInCollection([prepareMapFeature([place1, place3], 0, [30, 30])])).toEqual(
        expectedGeoJsonFeatureCollection,
      )
    })
  })

  it('should prepare map features', () => {
    expect(prepareMapFeature([place1, place3], 0, [30, 30])).toEqual(geoJsonMarkerFeature(0, place1, place3))
  })

  describe('prepareMapFeatures', () => {
    it('should group places with exactly the same coordinates into one feature', () => {
      expect(prepareMapFeatures([place1, place2, place4])).toEqual([
        geoJsonMarkerFeature(0, place1, place4),
        geoJsonMarkerFeature(1, place2),
      ])
    })

    it('should not group places that are close but not at the same coordinates', () => {
      expect(prepareMapFeatures([place1, place2, place3])).toEqual([
        geoJsonMarkerFeature(0, place1),
        geoJsonMarkerFeature(1, place2),
        geoJsonMarkerFeature(2, place3),
      ])
    })
  })
})
