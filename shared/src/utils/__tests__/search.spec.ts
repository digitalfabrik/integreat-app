import { filterLanguages, filterSortRegions, getMatchingAliases } from '../../index.ts'
import { createRegion } from '../../testing/index.ts'

describe('search', () => {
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

    it('should match postal codes and sort regions matching by own postal code before alias', () => {
      const regions = [
        createRegion({
          sortingName: 'Dillingen',
          aliases: { Lauingen: { latitude: 48.57, longitude: 10.43, postalCodes: ['89415'] } },
        }),
        createRegion({ sortingName: 'Augsburg', postalCodes: ['86150', '86152'] }),
        createRegion({
          sortingName: 'Aichach',
          aliases: { Affing: { latitude: 48.47, longitude: 10.98, postalCodes: ['86444'] } },
        }),
        createRegion({ sortingName: 'Nürnberg' }),
      ]
      expect(filterSortRegions(regions, '86152')).toEqual([regions[1]])
      expect(filterSortRegions(regions, '89415')).toEqual([regions[0]])
      expect(filterSortRegions(regions, '8')).toEqual([regions[1], regions[2], regions[0]])
    })
  })

  describe('getMatchingAliases', () => {
    it('should return aliases matching by name or postal code', () => {
      const aliases = {
        Gersthofen: { latitude: 48.42, longitude: 10.87, postalCodes: ['86368'] },
        Königsbrunn: { latitude: 48.27, longitude: 10.89 },
      }
      expect(getMatchingAliases(aliases, '863')).toEqual(['Gersthofen'])
      expect(getMatchingAliases(aliases, 'kön')).toEqual(['Königsbrunn'])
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
