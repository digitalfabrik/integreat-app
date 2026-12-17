import { waitFor } from '@testing-library/react-native'
import { DateTime } from 'luxon'
import { rrulestr } from 'rrule'

import { CategoriesMapModel, DateModel } from 'shared/api'
import {
  createCategory,
  createDate,
  createEvent,
  createFeaturedImage,
  createLocationWithoutCoordinates,
  createOffer,
  createOrganization,
  createRegion,
  createRootCategory,
} from 'shared/testing'

import BlobUtil from '../../__mocks__/react-native-blob-util'
import {
  RESOURCE_CACHE_DIR_PATH,
  UNVERSIONED_CONTENT_DIR_PATH,
  UNVERSIONED_RESOURCE_CACHE_DIR_PATH,
} from '../../constants/database'
import DatabaseContext from '../../models/DatabaseContext'
import DatabaseConnector from '../DatabaseConnector'

const now = DateTime.fromISO('2024-05-02T11:45:43.443+02:00')
jest.useFakeTimers({ now: now.toJSDate() })

const databaseConnector = new DatabaseConnector()
afterEach(() => {
  BlobUtil.fs._reset()
  jest.clearAllMocks()
})

describe('DatabaseConnector', () => {
  const region = 'augsburg'
  const language = 'de'
  const testRegions = [
    createRegion({
      code: 'augsburg',
      prefix: 'Stadt',
      eventsEnabled: true,
      localNewsEnabled: true,
      aliases: { Konigsbrunn: { latitude: 48.267499, longitude: 10.889586, postalCodes: ['86343'] } },
      postalCodes: ['86150'],
    }),
    createRegion({ code: 'oldtown', live: false, chatPrivacyPolicyUrl: 'https://example.com/privacy' }),
  ]
  const rootCategory = createRootCategory({ path: `/${region}/${language}` })
  const parentCategory = createCategory({
    id: 1,
    parentPath: rootCategory.path,
    thumbnail: 'https://cms.integreat-app.de/thumbnails/category_1.png',
    availableLanguages: { en: `/${region}/en/category-1` },
    organization: createOrganization(),
    embeddedOffers: [createOffer()],
    slugHistory: ['old-slug'],
  })
  const testCategoriesMap = new CategoriesMapModel([
    rootCategory,
    parentCategory,
    createCategory({ id: 2, parentPath: parentCategory.path }),
  ])
  const testEvents = [
    createEvent({
      id: 1,
      thumbnail: 'https://cms.integreat-app.de/thumbnails/event_1.png',
      meetingUrl: 'https://example.com/meeting',
      availableLanguages: { en: `/${region}/en/events/event-1` },
      featuredImage: createFeaturedImage(),
      placePath: `/${region}/${language}/places/place-1`,
      date: createDate({ recurrenceRule: rrulestr('DTSTART:20300101T090000\nRRULE:FREQ=WEEKLY;BYDAY=TU') }),
    }),
    createEvent({ id: 2, location: createLocationWithoutCoordinates(), date: createDate({ allDay: true }) }),
  ]
  const testResources = {
    de: {
      'https://test.de/path/to/resource/test.png': '/local/path/to/resource/b4b5dca65e423.png',
      'https://test.de/path/to/resource/test2.jpg': '/local/path/to/resource/970c65c41eac0.jpg',
    },
  }

  describe('isRegionsPersisted', () => {
    it('should return false if regions are not persisted', async () => {
      const isPersisted = await databaseConnector.isRegionsPersisted()
      expect(isPersisted).toBe(false)
    })

    it('should return true if regions are persisted', async () => {
      await databaseConnector.storeRegions(testRegions)
      const isPersisted = await databaseConnector.isRegionsPersisted()
      expect(isPersisted).toBe(true)
    })
  })

  describe('storeRegions', () => {
    it('should store the json file in the correct path', async () => {
      await databaseConnector.storeRegions(testRegions)
      expect(BlobUtil.fs.writeFile).toHaveBeenCalledWith(
        expect.stringContaining('/regions.json'),
        expect.any(String),
        expect.any(String),
      )
    })
  })

  describe('loadRegions', () => {
    it('should throw exception if regions are not persisted', async () => {
      await expect(databaseConnector.loadRegions()).rejects.toThrow()
    })

    it('should return a value that matches the one that was stored', async () => {
      await databaseConnector.storeRegions(testRegions)
      const regions = await databaseConnector.loadRegions()
      expect(regions).toStrictEqual(testRegions)
    })
  })

  describe('loadLastUpdate', () => {
    it('should return null if no data is persisted for a given region-language pair', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const dateTime = await databaseConnector.loadLastUpdate(context)
      expect(dateTime).toBeNull()
    })

    it('should throw if persisted data is malformed for a given region-language pair', async () => {
      const context = new DatabaseContext('tcc', 'de')
      BlobUtil.fs.writeFile(databaseConnector.getMetaRegionsPath(), '{ "i": "am": "malformed" } }', 'utf8')
      await expect(databaseConnector.loadLastUpdate(context)).rejects.toThrow()
    })

    it('should throw error if currentRegion in context is null', async () => {
      const context = new DatabaseContext(undefined, 'de')
      await expect(databaseConnector.loadLastUpdate(context)).rejects.toThrow()
    })

    it('should throw error if currentLanguage is null', async () => {
      const context = new DatabaseContext('tcc')
      await expect(databaseConnector.loadLastUpdate(context)).rejects.toThrow()
    })

    it('should return a DateTime that matches the one that was stored', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const dateExpected = DateTime.fromISO('2011-05-04T00:00:00.000Z')
      await databaseConnector.storeLastUsage(context)
      await databaseConnector.storeLastUpdate(dateExpected, context)
      expect(dateExpected).toStrictEqual(await databaseConnector.loadLastUpdate(context))
    })
  })

  describe('storeLastUpdate', () => {
    it('should throw error if currentRegion in context is null', async () => {
      const context = new DatabaseContext(undefined, 'de')
      const date = DateTime.fromISO('2011-05-04T00:00:00.000Z')
      await expect(databaseConnector.storeLastUpdate(date, context)).rejects.toThrow()
    })

    it('should throw error if currentLanguage in context is null', async () => {
      const context = new DatabaseContext('tcc')
      const date = DateTime.fromISO('2011-05-04T00:00:00.000Z')
      await expect(databaseConnector.storeLastUpdate(date, context)).rejects.toThrow()
    })

    it('should throw error if meta of region is null', async () => {
      const context = new DatabaseContext('tcc')
      const date = DateTime.fromISO('2011-05-04T00:00:00.000Z')
      await expect(databaseConnector.storeLastUpdate(date, context)).rejects.toThrow()
    })

    it('should override multiple lastUpdates of the same context', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const date = DateTime.fromISO('2011-05-04T00:00:00.000Z')
      const date2 = DateTime.fromISO('2012-05-04T00:00:00.000Z')
      await databaseConnector.storeLastUsage(context)
      await databaseConnector.storeLastUpdate(date, context)
      await databaseConnector.storeLastUpdate(date2, context)
      expect(date2).toStrictEqual(await databaseConnector.loadLastUpdate(context))
    })

    it('should store the json file in the correct path', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const date = DateTime.fromISO('2011-05-04T00:00:00.000Z')
      await databaseConnector.storeLastUsage(context)
      await databaseConnector.storeLastUpdate(date, context)
      expect(BlobUtil.fs.writeFile).toHaveBeenCalledWith(
        expect.stringContaining('regions-meta.json'),
        expect.any(String),
        expect.any(String),
      )
    })
  })

  describe('isCategoriesPersisted', () => {
    it('should return false if categories are not persisted', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const isPersisted = await databaseConnector.isCategoriesPersisted(context)
      expect(isPersisted).toBe(false)
    })

    it('should return true if categories are persisted', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeCategories(testCategoriesMap, context)
      const isPersisted = await databaseConnector.isCategoriesPersisted(context)
      expect(isPersisted).toBe(true)
    })
  })

  describe('storeCategories', () => {
    it('should store the json file in the correct path', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeCategories(testCategoriesMap, context)
      expect(BlobUtil.fs.writeFile).toHaveBeenCalledWith(
        expect.stringContaining('tcc/de/categories.json'),
        expect.any(String),
        expect.any(String),
      )
    })
  })

  describe('loadCategories', () => {
    it('should throw error if categories are not persisted', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await expect(databaseConnector.loadCategories(context)).rejects.toThrow()
    })

    it('should return a value that matches the one that was stored', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeCategories(testCategoriesMap, context)
      const categories = await databaseConnector.loadCategories(context)
      expect(categories.isEqual(testCategoriesMap)).toBe(true)
    })
  })

  describe('isEventsPersisted', () => {
    it('should return false if events are not persisted', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const isPersisted = await databaseConnector.isEventsPersisted(context)
      expect(isPersisted).toBe(false)
    })

    it('should return true if events are persisted', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeEvents(testEvents, context)
      const isPersisted = await databaseConnector.isEventsPersisted(context)
      expect(isPersisted).toBe(true)
    })
  })

  describe('storeEvents', () => {
    it('should store the json file in the correct path', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeEvents(testEvents, context)
      expect(BlobUtil.fs.writeFile).toHaveBeenCalledWith(
        expect.stringContaining('tcc/de/events.json'),
        expect.any(String),
        expect.any(String),
      )
    })
  })

  describe('loadEvents', () => {
    it('should throw error if events are not persisted', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await expect(databaseConnector.loadEvents(context)).rejects.toThrow()
    })

    it('should return a value that matches the one that was stored', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeEvents(testEvents, context)
      const events = await databaseConnector.loadEvents(context)
      expect(events).toHaveLength(testEvents.length)
      expect(events.every((event, i) => event.isEqual(testEvents[i]!))).toBeTruthy()
    })

    it('should correctly persist and load event dates', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeEvents(testEvents, context)
      const events = await databaseConnector.loadEvents(context)
      expect(events).toHaveLength(testEvents.length)
      expect(events.every((event, i) => event.isEqual(testEvents[i]!))).toBeTruthy()
    })

    it('should correctly keep offset over recurrences', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const recurrenceRule = rrulestr('DTSTART:20240116T090000\nRRULE:FREQ=WEEKLY;BYDAY=TU')
      const date = createDate({
        startDate: DateTime.fromISO('2024-01-16T10:00:00+01:00'),
        endDate: DateTime.fromISO('2024-01-16T12:00:00+01:00'),
        recurrenceRule,
      })
      const event = createEvent({ date })

      const expectedDate = '2024-05-07 : 10:00:00.000Z - 2024-05-07 : 12:00:00.000Z'
      const formatDate = (date: DateModel) =>
        `${date.startDate.toISODate()} : ${date.startDate.toISOTime()} - ${date.endDate?.toISODate()} : ${date.endDate?.toISOTime()}`

      expect(formatDate(event.date)).toStrictEqual(expectedDate)
      expect(formatDate(event.date.recurrences(1)[0]!)).toStrictEqual(expectedDate)

      await databaseConnector.storeEvents([event], context)
      const loadedEvent = (await databaseConnector.loadEvents(context))[0]!

      expect(formatDate(loadedEvent.date)).toStrictEqual(expectedDate)
      expect(formatDate(loadedEvent.date.recurrences(1)[0]!)).toStrictEqual(expectedDate)
      expect(loadedEvent.date.recurrenceRule).toEqual(date.recurrenceRule)
    })
  })

  describe('storeResourceCache', () => {
    it('should store the json file in the correct path', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeResourceCache(testResources, context)
      expect(BlobUtil.fs.writeFile).toHaveBeenCalledWith(
        expect.stringContaining('tcc/files.json'),
        expect.any(String),
        expect.any(String),
      )
    })
  })

  describe('loadResourceCache', () => {
    it('should return an empty value if resources are not persisted', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const cache = await databaseConnector.loadResourceCache(context)
      expect(cache).toEqual({})
    })

    it('should return a value that matches the one that was stored', async () => {
      const context = new DatabaseContext('tcc', 'de')
      await databaseConnector.storeResourceCache(testResources, context)
      const cache = await databaseConnector.loadResourceCache(context)
      expect(cache).toEqual(testResources)
    })
  })

  const expectExists = async (path: string, exists = true) => {
    const doesExist = await BlobUtil.fs.exists(path)
    expect(doesExist).toBe(exists)
  }

  const expectRegionFilesExist = async (region: string, exists = true) => {
    const context = new DatabaseContext(region)
    const resourcePath = databaseConnector.getResourceCachePath(context)
    await expectExists(resourcePath, exists)
    const contentPath = databaseConnector.getContentPath('categories', context)
    await expectExists(contentPath, exists)
  }

  const populateRegionContent = async (region: string) => {
    const context = new DatabaseContext(region)
    await databaseConnector.storeResourceCache(testResources, context)
    await databaseConnector.storeCategories(testCategoriesMap, context)
  }

  describe('storeLastUsage', () => {
    it('should store the usage of the passed region', async () => {
      const context = new DatabaseContext('augsburg')
      await databaseConnector.storeLastUsage(context)
      expect(JSON.parse(await BlobUtil.fs.readFile(databaseConnector.getMetaRegionsPath(), ''))).toEqual({
        augsburg: {
          lastUsage: now.toISO(),
          languages: {},
        },
      })
    })

    it('should delete old files if there are more than MAX_STORED_REGIONS', async () => {
      await populateRegionContent('muenchen')
      await populateRegionContent('dortmund')
      await populateRegionContent('ansbach')
      await populateRegionContent('regensburg')
      // We have to write this manually, since this is normally done in storeLastUsage, but it calls deleteOldFiles
      await BlobUtil.fs.writeFile(
        databaseConnector.getMetaRegionsPath(),
        JSON.stringify({
          muenchen: {
            languages: {},
            lastUsage: '2010-05-04T00:00:00.000',
          },
          dortmund: {
            languages: {},
            lastUsage: '2011-05-04T00:00:00.000',
          },
          ansbach: {
            languages: {},
            lastUsage: '2012-05-04T00:00:00.000',
          },
        }),
        '',
      )
      await databaseConnector.storeLastUsage(new DatabaseContext('regensburg'))
      await expectRegionFilesExist('muenchen', false)
      await expectRegionFilesExist('dortmund')
      await expectRegionFilesExist('ansbach')
      await expectRegionFilesExist('regensburg')
      expect(JSON.parse(await BlobUtil.fs.readFile(databaseConnector.getMetaRegionsPath(), ''))).toEqual({
        ansbach: {
          languages: {},
          lastUsage: '2012-05-04T00:00:00.000+02:00',
        },
        dortmund: {
          languages: {},
          lastUsage: '2011-05-04T00:00:00.000+02:00',
        },
        regensburg: {
          languages: {},
          lastUsage: '2024-05-02T11:45:43.443+02:00',
        },
      })
    })

    it('should override if persisted data is malformed for a given region-language pair', async () => {
      const context = new DatabaseContext('tcc', 'de')
      const path = databaseConnector.getMetaRegionsPath()
      BlobUtil.fs.writeFile(path, '{ "i": "am": "malformed" } }', 'utf8')
      await databaseConnector.storeLastUsage(context)
      expect(JSON.parse(await BlobUtil.fs.readFile(path, 'utf8'))).toEqual({
        tcc: {
          languages: {},
          lastUsage: '2024-05-02T11:45:43.443+02:00',
        },
      })
    })
  })

  describe('loadLastUsages', () => {
    it('should load last usages', async () => {
      await BlobUtil.fs.writeFile(
        databaseConnector.getMetaRegionsPath(),
        JSON.stringify({
          muenchen: {
            languages: {},
            lastUsage: '2010-05-04T00:00:00.000',
          },
          dortmund: {
            languages: {},
            lastUsage: '2011-05-04T00:00:00.000',
          },
          ansbach: {
            languages: {},
            lastUsage: '2012-05-04T00:00:00.000',
          },
          augsburg: {
            languages: {},
            lastUsage: '2014-05-04T00:00:00.000',
          },
          regensburg: {
            languages: {},
            lastUsage: '2013-05-04T00:00:00.000',
          },
        }),
        '',
      )
      expect(await databaseConnector.loadLastUsages()).toEqual([
        {
          region: 'muenchen',
          lastUsage: DateTime.fromISO('2010-05-04T00:00:00.000'),
        },
        {
          region: 'dortmund',
          lastUsage: DateTime.fromISO('2011-05-04T00:00:00.000'),
        },
        {
          region: 'ansbach',
          lastUsage: DateTime.fromISO('2012-05-04T00:00:00.000'),
        },
        {
          region: 'augsburg',
          lastUsage: DateTime.fromISO('2014-05-04T00:00:00.000'),
        },
        {
          region: 'regensburg',
          lastUsage: DateTime.fromISO('2013-05-04T00:00:00.000'),
        },
      ])
    })

    it('should throw array if persisted data is malformed', async () => {
      const path = databaseConnector.getMetaRegionsPath()
      BlobUtil.fs.writeFile(path, '{ "i": "am": "malformed" } }', 'utf8')
      await expect(databaseConnector.loadLastUsages()).rejects.toThrow()
    })
  })

  describe('deleteOldFiles', () => {
    it('should keep only the maximal number of caches and files', async () => {
      await populateRegionContent('muenchen')
      await populateRegionContent('dortmund')
      await populateRegionContent('ansbach')
      await populateRegionContent('regensburg')
      await populateRegionContent('augsburg')
      // We have to write this manually, since this is normally done in storeLastUsage, but it calls deleteOldFiles
      await BlobUtil.fs.writeFile(
        databaseConnector.getMetaRegionsPath(),
        JSON.stringify({
          muenchen: {
            languages: {},
            lastUsage: '2010-05-04T00:00:00.000',
          },
          dortmund: {
            languages: {},
            lastUsage: '2011-05-04T00:00:00.000',
          },
          ansbach: {
            languages: {},
            lastUsage: '2012-05-04T00:00:00.000',
          },
          augsburg: {
            languages: {},
            lastUsage: '2014-05-04T00:00:00.000',
          },
          regensburg: {
            languages: {},
            lastUsage: '2013-05-04T00:00:00.000',
          },
        }),
        '',
      )
      await databaseConnector.deleteOldFiles(new DatabaseContext('augsburg'))
      await expectRegionFilesExist('muenchen', false)
      await expectRegionFilesExist('dortmund', false)
      await expectRegionFilesExist('ansbach')
      await expectRegionFilesExist('regensburg')
      await expectRegionFilesExist('augsburg')
      expect(JSON.parse(await BlobUtil.fs.readFile(databaseConnector.getMetaRegionsPath(), ''))).toEqual({
        ansbach: {
          languages: {},
          lastUsage: '2012-05-04T00:00:00.000+02:00',
        },
        augsburg: {
          languages: {},
          lastUsage: '2014-05-04T00:00:00.000+02:00',
        },
        regensburg: {
          languages: {},
          lastUsage: '2013-05-04T00:00:00.000+02:00',
        },
      })
    })

    it('should not delete the resource cache of the same region', async () => {
      await populateRegionContent('augsburg')
      await populateRegionContent('dortmund')
      await populateRegionContent('ansbach')
      await populateRegionContent('regensburg')
      // We have to write this manually, since this is normally done in storeLastUsage, but it calls deleteOldFiles
      await BlobUtil.fs.writeFile(
        databaseConnector.getMetaRegionsPath(),
        JSON.stringify({
          augsburg: {
            languages: {},
            lastUsage: '2010-05-04T00:00:00.000',
          },
          dortmund: {
            languages: {},
            lastUsage: '2011-05-04T00:00:00.000',
          },
          ansbach: {
            languages: {},
            lastUsage: '2012-05-04T00:00:00.000',
          },
          regensburg: {
            languages: {},
            lastUsage: '2013-05-04T00:00:00.000',
          },
        }),
        '',
      )
      await databaseConnector.deleteOldFiles(new DatabaseContext('augsburg'))
      await expectRegionFilesExist('dortmund', false)
      await expectRegionFilesExist('ansbach')
      await expectRegionFilesExist('regensburg')
      await expectRegionFilesExist('augsburg')
      expect(JSON.parse(await BlobUtil.fs.readFile(databaseConnector.getMetaRegionsPath(), ''))).toEqual({
        ansbach: {
          languages: {},
          lastUsage: '2012-05-04T00:00:00.000+02:00',
        },
        augsburg: {
          languages: {},
          lastUsage: '2010-05-04T00:00:00.000+02:00',
        },
        regensburg: {
          languages: {},
          lastUsage: '2013-05-04T00:00:00.000+02:00',
        },
      })
    })
  })

  describe('readFile', () => {
    it('should correctly read file and parse json content', async () => {
      const content = ['this', 'is', 'my', 'custom', { content: 'CONTENT' }]
      const path = 'my-path'
      await BlobUtil.fs.writeFile(path, JSON.stringify(content), 'utf8')
      const readContent = await databaseConnector.readFile(path, content => content)
      expect(readContent).toEqual(content)
    })

    it('should delete file if json is corrupted', async () => {
      const path = 'my-path'
      await BlobUtil.fs.writeFile(path, '[', 'utf8')
      await expect(databaseConnector.readFile(path, content => content)).rejects.toEqual(
        new SyntaxError('Unexpected end of JSON input'),
      )
      expect(BlobUtil.fs.unlink).toHaveBeenCalledWith(path)
    })

    it('should delete file if json cannot be mapped', async () => {
      const path = 'my-path'
      await BlobUtil.fs.writeFile(path, `[{ "_code": "de", "_name": "Deutsch" }]`, 'utf8')
      await expect(databaseConnector.readFile<string, string>(path, content => content.toLowerCase())).rejects.toEqual(
        new TypeError('content.toLowerCase is not a function'),
      )
      expect(BlobUtil.fs.unlink).toHaveBeenCalledWith(path)
    })
  })

  describe('migration routine', () => {
    it('should delete old content dir if version is upgraded', async () => {
      BlobUtil.fs.isDir.mockImplementation(async path => path === UNVERSIONED_CONTENT_DIR_PATH)
      const _ = new DatabaseConnector()
      await waitFor(() => expect(BlobUtil.fs.unlink).toHaveBeenCalledWith(UNVERSIONED_CONTENT_DIR_PATH))
    })

    it('should delete old resource cache dir if version is upgraded', async () => {
      BlobUtil.fs.isDir.mockImplementation(async path => path === UNVERSIONED_RESOURCE_CACHE_DIR_PATH)
      const _ = new DatabaseConnector()
      await waitFor(() => expect(BlobUtil.fs.unlink).toHaveBeenCalledWith(UNVERSIONED_RESOURCE_CACHE_DIR_PATH))
    })

    it('should not delete current cache if new version exists', async () => {
      BlobUtil.fs.isDir.mockImplementation(async () => true)
      const _ = new DatabaseConnector()
      await waitFor(() => expect(BlobUtil.fs.isDir).toHaveBeenCalledWith(RESOURCE_CACHE_DIR_PATH))
      expect(BlobUtil.fs.unlink).not.toHaveBeenCalled()
    })
  })
})
