import EventModel from '../api/models/EventModel.ts'
import ExtendedDocumentModel from '../api/models/ExtendedDocumentModel.ts'
import PlaceModel from '../api/models/PlaceModel.ts'
import RegionModel from '../api/models/RegionModel.ts'
import { MAX_SEARCH_HISTORY_ENTRIES } from '../constants/index.ts'
import { BESCHEID_CHECK_ROUTE, CATEGORIES_ROUTE, EVENTS_ROUTE, PLACES_ROUTE } from '../routes/index.ts'
import { normalizeString } from './normalizeString.ts'

export const MATCH_WHITESPACE_AND_DASHES = /[\s-]+/

export const SEARCH_RESULT_TYPES = [CATEGORIES_ROUTE, EVENTS_ROUTE, PLACES_ROUTE] as const
export type SearchResultType = (typeof SEARCH_RESULT_TYPES)[number]

export const ALL_SEARCH_RESULT_TYPES = 'all'
export type SearchResultTypeOption = SearchResultType | typeof ALL_SEARCH_RESULT_TYPES

export const getSearchResultType = (document: ExtendedDocumentModel): SearchResultType => {
  if (document instanceof EventModel) {
    return EVENTS_ROUTE
  }
  if (document instanceof PlaceModel) {
    return PLACES_ROUTE
  }
  return CATEGORIES_ROUTE
}

type FilterSearchResultsByTypeReturn = {
  resultTypes: SearchResultType[]
  selectedResultType: SearchResultType | undefined
  filteredResults: ExtendedDocumentModel[]
}

export const filterSearchResultsByType = (
  results: ExtendedDocumentModel[],
  resultType: SearchResultType | undefined,
): FilterSearchResultsByTypeReturn => {
  const resultTypes = SEARCH_RESULT_TYPES.filter(type => results.some(result => getSearchResultType(result) === type))
  const selectedResultType = resultTypes.find(type => type === resultType)
  const filteredResults =
    selectedResultType === undefined
      ? results
      : results.filter(result => getSearchResultType(result) === selectedResultType)
  return { resultTypes, selectedResultType, filteredResults }
}

export const addToSearchHistory = (searchHistory: string[], query: string): string[] => {
  const searchTerm = query.trim()
  if (searchTerm.length === 0) {
    return searchHistory
  }
  const otherEntries = searchHistory.filter(entry => normalizeString(entry) !== normalizeString(searchTerm))
  return [searchTerm, ...otherEntries].slice(0, MAX_SEARCH_HISTORY_ENTRIES)
}

// Matches with all three string start cases, for ex. Landkreis Breisgau-Hochschwarzwald
const matchesWordStart = (text: string, normalizedFilter: string): boolean => {
  const normalizedSearchWords = normalizedFilter.split(MATCH_WHITESPACE_AND_DASHES)
  const normalizedTextWords = normalizeString(text).split(MATCH_WHITESPACE_AND_DASHES)
  return normalizedSearchWords.every(searchWord =>
    normalizedTextWords.some(textWord => textWord.startsWith(searchWord)),
  )
}

const safeLocaleCompare = (a: string | null | undefined, b: string | null | undefined): number =>
  (a ?? '').localeCompare(b ?? '')

const regionSort = (a: RegionModel, b: RegionModel): number =>
  safeLocaleCompare(a.sortingName, b.sortingName) || safeLocaleCompare(a.prefix, b.prefix)

export const getMatchingAliases = (aliases: Record<string, unknown> | null, filterText: string): string[] => {
  if (!aliases) {
    return []
  }

  const normalizedFilter = normalizeString(filterText)

  return Object.keys(aliases).filter(alias => matchesWordStart(alias, normalizedFilter))
}

// Ordered by relevance: Exact, word start, contains (without prefix) and alias.
const matchLevels = (normalizedFilter: string): ((region: RegionModel) => boolean)[] => [
  region =>
    normalizeString(region.name) === normalizedFilter || normalizeString(region.sortingName) === normalizedFilter,
  region => matchesWordStart(region.name, normalizedFilter),
  region => normalizeString(region.sortingName).includes(normalizedFilter),
  region => getMatchingAliases(region.aliases, normalizedFilter).length > 0,
]

export const filterSortRegions = (
  regions: RegionModel[],
  filterText: string,
  developerFriendly = false,
): RegionModel[] => {
  const normalizedFilter = normalizeString(filterText)
  if (normalizedFilter === 'wirschaffendas') {
    return regions.filter(region => !region.live).sort(regionSort)
  }

  const levels = matchLevels(normalizedFilter)
  return (
    regions
      // The Bescheid-Check feature is implemented on top of a region which is live for SEO-purposes but should not be visible in the region list
      .filter(region => (region.live && region.code !== BESCHEID_CHECK_ROUTE) || developerFriendly)
      .map(region => ({ region, level: levels.findIndex(matches => matches(region)) }))
      .filter(({ level }) => level !== -1)
      .sort((a, b) => a.level - b.level || regionSort(a.region, b.region))
      .map(({ region }) => region)
  )
}

export const getLanguageNames = (languageCode: string): Intl.DisplayNames | null => {
  try {
    return new Intl.DisplayNames([languageCode], { type: 'language' })
  } catch (_) {
    return null
  }
}

export const filterLanguages = <T extends { name: string; code: string }>(
  languages: T[],
  query: string,
  userLanguageCode: string,
  sourceLanguageCode: string,
): T[] => {
  const normalizedQuery = normalizeString(query)
  if (normalizedQuery.length === 0) {
    return languages
  }

  const userDisplayNames = getLanguageNames(userLanguageCode)
  const sourceDisplayNames = getLanguageNames(sourceLanguageCode)

  return languages.filter(
    language =>
      normalizeString(language.name).includes(normalizedQuery) ||
      normalizeString(userDisplayNames?.of(language.code) ?? '').includes(normalizedQuery) ||
      normalizeString(sourceDisplayNames?.of(language.code) ?? '').includes(normalizedQuery),
  )
}
