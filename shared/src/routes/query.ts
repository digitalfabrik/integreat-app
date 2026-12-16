import { DateTime } from 'luxon'

import {
  NEWS_SOURCE_FILTERS,
  NewsSourceFilter,
  Rating,
  RATING_NEGATIVE,
  RATING_POSITIVE,
  ThemeType,
} from '../constants/index.ts'
import { parseDate } from '../utils/date.ts'
import { safeParseInt } from '../utils/index.ts'
import { SEARCH_RESULT_TYPES, SearchResultType } from '../utils/search.ts'
import { parseTheme } from '../utils/theme.ts'
import { NonNullableRouteInformationType } from './RouteInformationTypes.ts'
import { PLACES_ROUTE, SEARCH_ROUTE } from './index.ts'

export const MULTI_PLACE_QUERY_KEY = 'multiplace'
export const SEARCH_QUERY_KEY = 'query'
export const SEARCH_FILTER_QUERY_KEY = 'searchFilter'
export const CHAT_QUERY_KEY = 'chat'
export const CHAT_ID_QUERY_KEY = 'chatId'
export const THEME_QUERY_KEY = 'theme'
export const FEEDBACK_QUERY_KEY = 'feedback'
export const PLACE_CATEGORY_QUERY_KEY = 'category'
export const ZOOM_QUERY_KEY = 'zoom'
export const START_DATE_QUERY_KEY = 'start'
export const END_DATE_QUERY_KEY = 'end'
export const NEWS_SOURCE_FILTER_QUERY_KEY = 'source'
export const REGION_QUERY_KEY = 'region'

export const queryStringFromRouteInformation = (
  routeInformation: NonNullableRouteInformationType,
): string | undefined => {
  const queryParams = []
  if (CHAT_QUERY_KEY in routeInformation && routeInformation.chat) {
    queryParams.push([CHAT_QUERY_KEY, routeInformation.chat.toString()])
  }
  if (CHAT_ID_QUERY_KEY in routeInformation && routeInformation.chatId) {
    queryParams.push([CHAT_ID_QUERY_KEY, routeInformation.chatId])
  }
  if (THEME_QUERY_KEY in routeInformation && routeInformation.theme) {
    queryParams.push([THEME_QUERY_KEY, routeInformation.theme])
  }
  if (routeInformation.route === PLACES_ROUTE) {
    const { multiPlace, placeCategoryId, zoom } = routeInformation
    if (multiPlace !== undefined) {
      queryParams.push([MULTI_PLACE_QUERY_KEY, multiPlace.toString()])
    }
    if (placeCategoryId !== undefined) {
      queryParams.push([PLACE_CATEGORY_QUERY_KEY, placeCategoryId.toString()])
    }
    if (zoom !== undefined) {
      queryParams.push([ZOOM_QUERY_KEY, zoom.toString()])
    }
  }
  if (routeInformation.route === SEARCH_ROUTE) {
    const { searchText } = routeInformation
    if (searchText) {
      queryParams.push([SEARCH_QUERY_KEY, searchText])
    }
  }
  return queryParams.length > 0 ? `?${new URLSearchParams(queryParams).toString()}` : undefined
}

export type QueryParams = {
  chat: true | undefined
  feedback: Rating | true | undefined
  chatId: string | undefined
  theme: ThemeType | undefined
  searchText: string | undefined
  searchFilter: SearchResultType | undefined
  multiPlace: number | undefined
  placeCategoryId: number | undefined
  zoom: number | undefined
  source: NewsSourceFilter | undefined
  start: DateTime | undefined
  end: DateTime | undefined
  region: string | undefined
}

const parseFeedback = (value: string | null): Rating | true | undefined => {
  if (value === RATING_POSITIVE || value === RATING_NEGATIVE) {
    return value
  }
  if (value === 'true') {
    return true
  }
  return undefined
}

export const parseQueryParams = (queryParams: URLSearchParams): QueryParams => {
  const searchText = queryParams.get(SEARCH_QUERY_KEY) ?? undefined
  const searchFilter = SEARCH_RESULT_TYPES.find(type => type === queryParams.get(SEARCH_FILTER_QUERY_KEY))
  const chat = queryParams.get(CHAT_QUERY_KEY) === 'true' || undefined
  const chatId = queryParams.get(CHAT_ID_QUERY_KEY) ?? undefined
  const theme = parseTheme(queryParams.get(THEME_QUERY_KEY))
  const feedback = parseFeedback(queryParams.get(FEEDBACK_QUERY_KEY))
  const multiPlace = safeParseInt(queryParams.get(MULTI_PLACE_QUERY_KEY))
  const placeCategoryId = safeParseInt(queryParams.get(PLACE_CATEGORY_QUERY_KEY))
  const zoom = safeParseInt(queryParams.get(ZOOM_QUERY_KEY))
  const source = NEWS_SOURCE_FILTERS.find(filter => filter === queryParams.get(NEWS_SOURCE_FILTER_QUERY_KEY))
  const start = parseDate(queryParams.get(START_DATE_QUERY_KEY))
  const end = parseDate(queryParams.get(END_DATE_QUERY_KEY))
  const region = queryParams.get(REGION_QUERY_KEY) ?? undefined
  return {
    searchText,
    searchFilter,
    multiPlace,
    placeCategoryId,
    zoom,
    chat,
    chatId,
    theme,
    feedback,
    source,
    start,
    end,
    region,
  }
}

export const toQueryParams = ({
  multiPlace,
  placeCategoryId,
  zoom,
  searchText,
  searchFilter,
  chat,
  chatId,
  theme,
  feedback,
  source,
  start,
  end,
  region,
}: Partial<QueryParams>): URLSearchParams => {
  const queryParams: [string, string | undefined][] = [
    [SEARCH_QUERY_KEY, searchText],
    [SEARCH_FILTER_QUERY_KEY, searchFilter],
    [CHAT_QUERY_KEY, chat?.toString()],
    [CHAT_ID_QUERY_KEY, chatId],
    [THEME_QUERY_KEY, theme],
    [FEEDBACK_QUERY_KEY, feedback?.toString()],
    [MULTI_PLACE_QUERY_KEY, multiPlace?.toString()],
    [PLACE_CATEGORY_QUERY_KEY, placeCategoryId?.toString()],
    [ZOOM_QUERY_KEY, zoom?.toString()],
    [NEWS_SOURCE_FILTER_QUERY_KEY, source],
    [START_DATE_QUERY_KEY, start?.toISODate()],
    [END_DATE_QUERY_KEY, end?.toISODate()],
    [REGION_QUERY_KEY, region],
  ]
  return new URLSearchParams(
    queryParams.filter((it): it is [string, string] => it[1] !== undefined && it[1].length !== 0),
  )
}
