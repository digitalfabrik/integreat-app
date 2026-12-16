import { CATEGORIES_ROUTE, EVENTS_ROUTE, filterLanguages, filterSortRegions, PLACES_ROUTE } from '../../index.ts'
import { createCategory, createEvent, createPlace, createRegion } from '../../testing/index.ts'
import { addToSearchHistory, filterSearchResultsByType, getSearchResultType } from '../search.ts'

describe('search', () => {
  describe('getSearchResultType', () => {
    it('should get the type of the search result', () => {
      expect(getSearchResultType(createCategory())).toBe(CATEGORIES_ROUTE)
      expect(getSearchResultType(createEvent())).toBe(EVENTS_ROUTE)
      expect(getSearchResultType(createPlace())).toBe(PLACES_ROUTE)
    })
  })

  describe('filterSearchResultsByType', () => {
    const category = createCategory()
    const place = createPlace()
    const results = [place, category]

    it('should return the contained types in a fixed order and all results if no type is selected', () => {
      expect(filterSearchResultsByType(results, undefined)).toEqual({
        resultTypes: [CATEGORIES_ROUTE, PLACES_ROUTE],
        selectedResultType: undefined,
        filteredResults: results,
      })
    })

    it('should filter the results by the selected type', () => {
      expect(filterSearchResultsByType(results, PLACES_ROUTE)).toEqual({
        resultTypes: [CATEGORIES_ROUTE, PLACES_ROUTE],
        selectedResultType: PLACES_ROUTE,
        filteredResults: [place],
      })
    })

    it('should fall back to all results if the selected type is not contained', () => {
      expect(filterSearchResultsByType(results, EVENTS_ROUTE)).toEqual({
        resultTypes: [CATEGORIES_ROUTE, PLACES_ROUTE],
        selectedResultType: undefined,
        filteredResults: results,
      })
    })
  })

  describe('addToSearchHistory', () => {
    it('should add the trimmed query to the front and remove equal entries', () => {
      expect(addToSearchHistory(['Wohnung', 'arbeit'], ' Arbeit ')).toEqual(['Arbeit', 'Wohnung'])
    })

    it('should not add empty queries', () => {
      expect(addToSearchHistory(['Wohnung'], '  ')).toEqual(['Wohnung'])
    })

    it('should keep only the most recent entries', () => {
      const searchHistory = ['1', '2', '3', '4', '5']
      expect(addToSearchHistory(searchHistory, '6')).toEqual(['6', '1', '2', '3', '4'])
    })
  })

  describe('filterSortRegions', () => {
    const defaultAliases: Record<string, { latitude: number; longitude: number }> = {
      Königsbrunn: {
        latitude: 48.267499,
        longitude: 10.889586,
      },
    }
    const region = ({ prefix = 'Stadt', sortingName = 'Augsburg', live = true, aliases = defaultAliases }) =>
      createRegion({
        name: [prefix, sortingName].join(' '),
        code: sortingName.toLowerCase(),
        live,
        sortingName,
        prefix,
        aliases,
      })

    it('should sort by sorting name', () => {
      const regions = [
        region({ sortingName: 'Günzburg' }),
        region({ sortingName: 'Dillingen' }),
        region({ sortingName: 'Augsburg' }),
        region({ sortingName: 'Aichach' }),
      ]
      expect(filterSortRegions(regions, '')).toEqual([regions[3], regions[2], regions[1], regions[0]])
    })

    it('should sort by prefix if sorting names are equal', () => {
      const regions = [
        region({ sortingName: 'Dillingen' }),
        region({ sortingName: 'Augsburg', prefix: 'Stadt' }),
        region({ sortingName: 'Augsburg', prefix: '' }),
        region({ sortingName: 'Aichach' }),
        region({ sortingName: 'Augsburg', prefix: 'Landkreis' }),
      ]
      expect(filterSortRegions(regions, '')).toEqual([regions[3], regions[2], regions[4], regions[1], regions[0]])
    })

    it('should only keep live and valid regions', () => {
      const regions = [
        region({ sortingName: 'Aichach', live: true }),
        region({ sortingName: 'Augsburg', live: false }),
        region({ sortingName: 'Augsburg', prefix: 'Stadt', live: true }),
        region({ sortingName: 'Dillingen', live: false }),
      ]
      expect(filterSortRegions(regions, '')).toEqual([regions[0], regions[2]])
    })

    it('should return all valid matching regions if developer friendly', () => {
      const regions = [
        region({ sortingName: 'Aichach', live: true }),
        region({ sortingName: 'Augsburg', live: false }),
        region({ sortingName: 'Augsburg', prefix: 'Stadt', live: true }),
        region({ sortingName: 'Dillingen', live: false }),
      ]
      expect(filterSortRegions(regions, 'a', true)).toEqual([regions[0], regions[1], regions[2]])
    })

    it('should return all non live regions if filter text is wirschaffendas', () => {
      const regions = [
        region({ sortingName: 'Aichach', live: true }),
        region({ sortingName: 'Augsburg', live: false }),
        region({ sortingName: 'Augsburg', prefix: 'Stadt', live: true }),
        region({ sortingName: 'Dillingen', live: false }),
      ]
      expect(filterSortRegions(regions, 'wirschaffendas', true)).toEqual([regions[1], regions[3]])
    })

    it('should only return live regions with matching names or aliases', () => {
      const regions = [
        region({ sortingName: 'Aichach' }),
        region({ sortingName: 'Bad Kissingen', prefix: 'Landkreis', live: false }),
        region({ sortingName: 'Augsburg', prefix: 'Stadt' }),
        region({ sortingName: 'Baden-Baden' }),
        region({
          sortingName: 'Dillingen',
          aliases: {
            Bächingen: {
              latitude: 48.267499,
              longitude: 10.889586,
            },
          },
        }),
        region({
          sortingName: 'Friedberg',
          aliases: {
            Bachern: {
              latitude: 48.267499,
              longitude: 10.889586,
            },
          },
        }),
        region({ sortingName: 'Nürnberg' }),
      ]
      expect(filterSortRegions(regions, 'ba')).toEqual([regions[3], regions[4], regions[5]])
    })

    it('should match names mid-word but prefixes and aliases only at word start', () => {
      const regions = [
        region({ sortingName: 'Aichach', prefix: 'Landkreis' }),
        region({ sortingName: 'Stadtbaden' }),
        region({
          sortingName: 'Dillingen',
          aliases: {
            Musterstadtbäden: {
              latitude: 48.267499,
              longitude: 10.889586,
            },
          },
        }),
      ]
      expect(filterSortRegions(regions, 'ba')).toEqual([regions[1]])
      expect(filterSortRegions(regions, 'kreis')).toEqual([])
    })

    it('should match regions with dashes in their name', () => {
      const regions = [
        region({ sortingName: 'Rems-Murr-Kreis', prefix: '' }),
        region({ sortingName: 'Alzey-Worms', prefix: 'Landkreis' }),
        region({ sortingName: 'Breisgau-Hochschwarzwald', prefix: 'Landkreis' }),
      ]
      expect(filterSortRegions(regions, 'Rems-Murr-Kreis')).toEqual([regions[0]])
      expect(filterSortRegions(regions, 'rems-murr')).toEqual([regions[0]])
      expect(filterSortRegions(regions, 'Alzey-Worms')).toEqual([regions[1]])
      expect(filterSortRegions(regions, 'alzey')).toEqual([regions[1]])
      expect(filterSortRegions(regions, 'Landkreis Breisgau-Hochschwarzwald')).toEqual([regions[2]])
    })

    it('should sort by match priority before sorting name', () => {
      const regions = [
        region({ sortingName: 'Aichach', aliases: { Burgheim: { latitude: 48.267499, longitude: 10.889586 } } }),
        region({ sortingName: 'Augsburg', aliases: { Burgau: { latitude: 48.267499, longitude: 10.889586 } } }),
        region({ sortingName: 'Burglengenfeld', prefix: 'Landkreis' }),
        region({ sortingName: 'Burg' }),
      ]
      expect(filterSortRegions(regions, 'burg')).toEqual([regions[3], regions[2], regions[1], regions[0]])
    })

    it('should sort regions matching by name before regions only matching by alias', () => {
      const regions = [
        region({
          sortingName: 'Bad Kissingen',
          prefix: 'Landkreis',
          aliases: { Münnerstadt: { latitude: 48.267499, longitude: 10.889586 } },
        }),
        region({ sortingName: 'München', prefix: 'Stadt' }),
        region({ sortingName: 'München', prefix: 'Landkreis' }),
      ]
      expect(filterSortRegions(regions, 'Mü')).toEqual([regions[2], regions[1], regions[0]])
    })
  })
})

describe('filterLanguages', () => {
  const languages = [{ code: 'en', path: '/augsburg/en/', name: 'English' }]
  const userLanguage = 'de'
  const sourceLanguage = 'fr'

  it('should return true for an empty query', () => {
    const query = ''
    expect(filterLanguages(languages, query, userLanguage, userLanguage)).toEqual(languages)
  })

  it('should return true if the query matches the name in the language of the current languages', () => {
    const query = 'english'
    expect(filterLanguages(languages, query, userLanguage, userLanguage)).toEqual(languages)
  })

  it('should return true if the query matches the name in the current language', () => {
    const query = 'angl'
    expect(filterLanguages(languages, query, sourceLanguage, userLanguage)).toEqual(languages)
  })

  it('should return true if the query matches the name in the fallback language', () => {
    const query = 'englisch'
    expect(filterLanguages(languages, query, sourceLanguage, userLanguage)).toEqual(languages)
  })

  it('should return false if nothing matches', () => {
    const query = 'xyz'
    expect(filterLanguages(languages, query, userLanguage, userLanguage)).toEqual([])
  })

  it('should not crash if the user language code is invalid', () => {
    const query = 'english'
    expect(() => filterLanguages(languages, query, 'asdf', sourceLanguage)).not.toThrow()
    expect(filterLanguages(languages, query, 'asdf', sourceLanguage)).toEqual(languages)
  })

  it('should not crash if the source language code is invalid', () => {
    const query = 'english'
    expect(() => filterLanguages(languages, query, userLanguage, 'asdf')).not.toThrow()
    expect(filterLanguages(languages, query, userLanguage, 'asdf')).toEqual(languages)
  })

  it('should still match by language name when both display-name locales are invalid', () => {
    const query = 'english'
    expect(filterLanguages(languages, query, 'asdf', 'asdf')).toEqual(languages)
  })

  it('should return no matches for a non-name query when both display-name locales are invalid', () => {
    const query = 'englisch'
    expect(filterLanguages(languages, query, 'asdf', 'asdf')).toEqual([])
  })
})
