import { DateTime } from 'luxon'

import { CategoriesMapModel } from 'shared/api'
import {
  createCategory,
  createContact,
  createEvent,
  createOffer,
  createOpeningHours,
  createOrganization,
  createPlace,
  createPlaceCategory,
  createRegion,
  createRootCategory,
} from 'shared/testing'

import BlobUtil from '../../__mocks__/react-native-blob-util'
import DatabaseContext from '../../models/DatabaseContext'
import DatabaseConnector from '../DatabaseConnector'
import defaultDataContainer from '../DefaultDataContainer'

const testResources = {
  'https://test.de/path/to/resource/test.png': '/local/path/to/resource2/b4b5dca65e423.png',
}
const previousResources = {
  'https://test.de/path/to/resource/test.png': '/local/path/to/resource/b4b5dca65e423.png',
}
const anotherTestResources = {
  'https://test.de/path/to/anotherResource/test.png': '/local/path/to/resource3/b4b5dca65e424.png',
}

describe('DefaultDataContainer', () => {
  beforeEach(() => {
    BlobUtil.fs._reset()
    jest.clearAllMocks()
    defaultDataContainer.clearInMemoryCache()
  })

  const region = 'augsburg'
  const language = 'de'
  const testPlaces = [
    createPlace({
      id: 1,
      openingHours: [createOpeningHours({ openAllDay: true })],
      contacts: [createContact()],
      organization: createOrganization(),
      barrierFree: true,
    }),
    createPlace({
      id: 2,
      category: createPlaceCategory({ id: 6, name: 'Dienstleistung' }),
      openingHours: [createOpeningHours({ appointmentOnly: true })],
      appointmentUrl: 'https://example.com/appointment',
      barrierFree: false,
    }),
  ]
  const testRegions = [
    createRegion({ code: 'augsburg', prefix: 'Stadt', eventsEnabled: true }),
    createRegion({ code: 'oldtown', live: false, chatPrivacyPolicyUrl: 'https://example.com/privacy' }),
  ]
  const rootCategory = createRootCategory({ path: `/${region}/${language}` })
  const testCategoriesMap = new CategoriesMapModel([
    rootCategory,
    createCategory({
      id: 1,
      parentPath: rootCategory.path,
      organization: createOrganization(),
      embeddedOffers: [createOffer()],
    }),
    createCategory({ id: 2, parentPath: rootCategory.path }),
  ])
  const anotherRootCategory = createRootCategory({ path: `/${region}/en` })
  const anotherTestCategoriesMap = new CategoriesMapModel([
    anotherRootCategory,
    createCategory({ id: 3, parentPath: anotherRootCategory.path }),
  ])
  const testEvents = [
    createEvent({ id: 1, thumbnail: 'https://cms.integreat-app.de/thumbnails/event_1.png' }),
    createEvent({ id: 2, meetingUrl: 'https://example.com/meeting' }),
  ]

  describe('isCached', () => {
    it('should return true if CacheType places is stored', async () => {
      await defaultDataContainer.setPlaces('testRegion', 'de', testPlaces)
      const context = new DatabaseContext('testRegion', 'de')
      expect(defaultDataContainer.isCached('places', context)).toBe(true)
    })
    it('should return false if CacheType places is not stored', () => {
      expect(defaultDataContainer.isCached('places', new DatabaseContext())).toBe(false)
    })
    it('should return true if CacheType is stored', async () => {
      await defaultDataContainer.setRegions(testRegions)
      expect(defaultDataContainer.isCached('regions', new DatabaseContext())).toBe(true)
    })
    it('should return false if CacheType is not stored', () => {
      expect(defaultDataContainer.isCached('regions', new DatabaseContext())).toBe(false)
    })
  })
  it('should return persisted places data if not cached', async () => {
    await defaultDataContainer.setPlaces('testRegion', 'de', [testPlaces[0]!])
    await defaultDataContainer.setPlaces('anotherTestRegion', 'en', [testPlaces[1]!])
    const receivedTestPlaces = await defaultDataContainer.getPlaces('testRegion', 'de')
    const receivedAnotherTestPlaces = await defaultDataContainer.getPlaces('anotherTestRegion', 'en')
    expect(receivedTestPlaces[0]!.isEqual(testPlaces[0]!)).toBeTruthy()
    expect(receivedAnotherTestPlaces[0]!.isEqual(testPlaces[1]!)).toBeTruthy()
  })
  it('should return persisted data if not cached', async () => {
    await defaultDataContainer.setRegions(testRegions)
    defaultDataContainer.clearInMemoryCache()
    const regions = await defaultDataContainer.getRegions()
    expect(regions).toEqual(testRegions)
  })
  it('should return the category associated with the context', async () => {
    await defaultDataContainer.setCategoriesMap('testRegion', 'de', testCategoriesMap)
    await defaultDataContainer.setCategoriesMap('anotherTestRegion', 'en', anotherTestCategoriesMap)
    const receivedTestCategories = await defaultDataContainer.getCategoriesMap('testRegion', 'de')
    const receivedAnotherTestCategories = await defaultDataContainer.getCategoriesMap('anotherTestRegion', 'en')
    expect(receivedTestCategories.isEqual(testCategoriesMap)).toBeTruthy()
    expect(receivedAnotherTestCategories.isEqual(anotherTestCategoriesMap)).toBeTruthy()
  })
  it('should return the events associated with the context', async () => {
    await defaultDataContainer.setEvents('testRegion', 'de', [testEvents[0]!])
    await defaultDataContainer.setEvents('anotherTestRegion', 'en', [testEvents[1]!])
    const receivedTestEvents = await defaultDataContainer.getEvents('testRegion', 'de')
    const receivedAnotherTestEvents = await defaultDataContainer.getEvents('anotherTestRegion', 'en')
    expect(receivedTestEvents[0]!.isEqual(testEvents[0]!)).toBeTruthy()
    expect(receivedAnotherTestEvents[0]!.isEqual(testEvents[1]!)).toBeTruthy()
  })
  it('should return the places associated with the context', async () => {
    await defaultDataContainer.setPlaces('testRegion', 'de', [testPlaces[0]!])
    await defaultDataContainer.setPlaces('anotherTestRegion', 'en', [testPlaces[1]!])
    const receivedTestPlaces = await defaultDataContainer.getPlaces('testRegion', 'de')
    const receivedAnotherTestPlaces = await defaultDataContainer.getPlaces('anotherTestRegion', 'en')
    expect(receivedTestPlaces[0]!.isEqual(testPlaces[0]!)).toBeTruthy()
    expect(receivedAnotherTestPlaces[0]!.isEqual(testPlaces[1]!)).toBeTruthy()
  })
  it('should return the resources associated with the context', async () => {
    await defaultDataContainer.setResourceCache('testRegion', 'de', testResources)
    await defaultDataContainer.setResourceCache('anotherTestRegion', 'en', anotherTestResources)
    const receivedTestResources = await defaultDataContainer.getResourceCache('testRegion', 'de')
    const receivedAnotherTestResources = await defaultDataContainer.getResourceCache('anotherTestRegion', 'en')
    expect(receivedTestResources).toEqual(testResources)
    expect(receivedAnotherTestResources).toEqual(anotherTestResources)
  })
  it('should return an empty object if no resources were found', async () => {
    await defaultDataContainer.setResourceCache('testRegion', 'de', testResources)
    const result = await defaultDataContainer.getResourceCache('testRegion', 'en')
    expect(result).toEqual({})
  })
  it('should return the lastUpdateDateTime associated with the context', async () => {
    const databaseConnector = new DatabaseConnector()
    await databaseConnector.storeLastUsage(new DatabaseContext('testRegion'))
    await databaseConnector.storeLastUsage(new DatabaseContext('anotherTestRegion'))
    const lastUpdate = DateTime.fromISO('2011-02-04T00:00:00.000Z')
    const anotherLastUpdate = DateTime.fromISO('2012-02-04T00:00:00.000Z')
    await defaultDataContainer.setLastUpdate('testRegion', 'de', lastUpdate)
    await defaultDataContainer.setLastUpdate('anotherTestRegion', 'en', anotherLastUpdate)
    const receivedLastUpdate = await defaultDataContainer.getLastUpdate('testRegion', 'de')
    const receivedAnotherLastUpdate = await defaultDataContainer.getLastUpdate('anotherTestRegion', 'en')
    expect(receivedLastUpdate !== null && lastUpdate.hasSame(receivedLastUpdate, 'day')).toBe(true)
    expect(
      receivedAnotherLastUpdate !== null && anotherLastUpdate.hasSame(receivedAnotherLastUpdate, 'millisecond'),
    ).toBe(true)
  })
  describe('setResourceCache', () => {
    it('should not delete any data if there are no previous resources available', async () => {
      await defaultDataContainer.setResourceCache('testRegion', 'de', testResources)
      expect(BlobUtil.fs.unlink).not.toHaveBeenCalled()
    })
    it('should unlink the outdated resources if there are new resources available', async () => {
      await defaultDataContainer.setResourceCache('testRegion', 'de', previousResources)
      // Add mock file, normally this is done in the NativeFetcherModule.fetchAsync
      await BlobUtil.fs.writeFile('/local/path/to/resource/b4b5dca65e423.png', '', 'UTF-8')
      await defaultDataContainer.setResourceCache('testRegion', 'de', testResources)
      expect(BlobUtil.fs.unlink).toHaveBeenCalledWith('/local/path/to/resource/b4b5dca65e423.png')
    })
  })
  describe('regionsAvailable', () => {
    it('should return true, if regions are cached', async () => {
      await defaultDataContainer.setRegions(testRegions)
      const isAvailable = await defaultDataContainer.regionsAvailable()
      expect(isAvailable).toBe(true)
    })
  })
  describe('categoriesAvailable', () => {
    it('should return true, if categories are cached', async () => {
      await defaultDataContainer.setCategoriesMap('testRegion', 'de', testCategoriesMap)
      const isAvailable = await defaultDataContainer.categoriesAvailable('testRegion', 'de')
      expect(isAvailable).toBe(true)
    })
  })
  describe('eventsAvailable', () => {
    it('should return true, if events are cached', async () => {
      await defaultDataContainer.setEvents('testRegion', 'de', testEvents)
      const isAvailable = await defaultDataContainer.eventsAvailable('testRegion', 'de')
      expect(isAvailable).toBe(true)
    })
  })
  describe('placesAvailable', () => {
    it('should return true, if places are cached', async () => {
      await defaultDataContainer.setPlaces('testRegion', 'de', testPlaces)
      const isAvailable = await defaultDataContainer.placesAvailable('testRegion', 'de')
      expect(isAvailable).toBe(true)
    })
  })
})
