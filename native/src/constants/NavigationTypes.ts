import { RouteProp } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { DateTime } from 'luxon'

import {
  CategoriesRouteType,
  LanguagesRouteType,
  ImprintRouteType,
  MainImprintRouteType,
  EventsRouteType,
  FeedbackRouteType,
  ImageViewRouteType,
  IntroRouteType,
  RegionsRouteType,
  NewsRouteType,
  PdfViewRouteType,
  PlacesRouteType,
  RedirectRouteType,
  SearchRouteType,
  SettingsRouteType,
  PLACES_ROUTE,
  CATEGORIES_ROUTE,
  REGIONS_ROUTE,
  INTRO_ROUTE,
  REDIRECT_ROUTE,
  EVENTS_ROUTE,
  NEWS_ROUTE,
  IMPRINT_ROUTE,
  MAIN_IMPRINT_ROUTE,
  SETTINGS_ROUTE,
  SEARCH_ROUTE,
  LANGUAGES_ROUTE,
  PDF_VIEW_ROUTE,
  IMAGE_VIEW_ROUTE,
  FEEDBACK_ROUTE,
  SUGGEST_TO_REGION_ROUTE,
  SuggestToRegionRouteType,
  OPEN_SOURCE_ROUTE,
  OpenSourceRouteType,
  EXTERNAL_SOURCES_ROUTE,
  ExternalSourcesRouteType,
  BOTTOM_TAB_ROUTE,
  BottomTabRouteType,
  CATEGORIES_TAB_ROUTE,
  CategoriesTabRouteType,
  EVENTS_TAB_ROUTE,
  EventsTabRouteType,
  PLACES_TAB_ROUTE,
  PlacesTabRouteType,
  NEWS_TAB_ROUTE,
  NewsTabRouteType,
  CHAT_ROUTE,
  ChatRouteType,
  Rating,
  NewsSourceFilter,
} from 'shared'
import { LanguageModel, FeedbackType } from 'shared/api'

import { NavigatorIds } from './index'

export type NestedRoutesType = CategoriesRouteType | PlacesRouteType | EventsRouteType | NewsRouteType

export type TabRoutesType = CategoriesTabRouteType | EventsTabRouteType | PlacesTabRouteType | NewsTabRouteType

export type RootRoutesType =
  | RedirectRouteType
  | IntroRouteType
  | RegionsRouteType
  | SuggestToRegionRouteType
  | ImprintRouteType
  | MainImprintRouteType
  | SettingsRouteType
  | SearchRouteType
  | LanguagesRouteType
  | PdfViewRouteType
  | ImageViewRouteType
  | FeedbackRouteType
  | OpenSourceRouteType
  | ExternalSourcesRouteType
  | ChatRouteType
  | BottomTabRouteType

export type RoutesType = RootRoutesType | TabRoutesType | NestedRoutesType

type RouteTitle = {
  title?: string
}

export type NestedRoutesParamsType = {
  [CATEGORIES_ROUTE]: RouteTitle & {
    path?: string
  }
  [PLACES_ROUTE]: RouteTitle & {
    slug?: string
    multiPlace?: number
    placeCategoryId?: number
    zoom?: number
  }
  [EVENTS_ROUTE]: RouteTitle & {
    slug?: string
    startDate?: DateTime
    endDate?: DateTime
  }
  [NEWS_ROUTE]: RouteTitle & {
    id: string | null
    sourceFilter?: NewsSourceFilter
  }
}

export type TabRoutesParamsType = {
  [CATEGORIES_TAB_ROUTE]: { screen: CategoriesRouteType; params: NestedRoutesParamsType[CategoriesRouteType] }
  [EVENTS_TAB_ROUTE]: { screen: EventsRouteType; params: NestedRoutesParamsType[EventsRouteType] }
  [PLACES_TAB_ROUTE]: { screen: PlacesRouteType; params: NestedRoutesParamsType[PlacesRouteType] }
  [NEWS_TAB_ROUTE]: { screen: NewsRouteType; params: NestedRoutesParamsType[NewsRouteType] }
}

export type RootRoutesParamsType = {
  [REDIRECT_ROUTE]: {
    url: string
  }
  [INTRO_ROUTE]: undefined
  [REGIONS_ROUTE]: RouteTitle | undefined
  [SUGGEST_TO_REGION_ROUTE]: undefined
  [CHAT_ROUTE]: RouteTitle | undefined
  [IMPRINT_ROUTE]: RouteTitle | undefined
  [MAIN_IMPRINT_ROUTE]: RouteTitle | undefined
  [EXTERNAL_SOURCES_ROUTE]: RouteTitle | undefined
  [SETTINGS_ROUTE]: RouteTitle | undefined
  [SEARCH_ROUTE]: RouteTitle & {
    searchText?: string | null
  }
  [OPEN_SOURCE_ROUTE]: RouteTitle | undefined
  [LANGUAGES_ROUTE]: {
    languages: LanguageModel[]
    availableLanguages: string[]
    routeType: FeedbackType | null
    slug?: string
  }
  [PDF_VIEW_ROUTE]: {
    url: string
    shareUrl: string
  }
  [IMAGE_VIEW_ROUTE]: {
    url: string
    shareUrl: string
  }
  [FEEDBACK_ROUTE]: RouteTitle & {
    routeType: FeedbackType | null
    language: string
    regionCode: string | null
    query?: string
    slug?: string
    rating?: Rating
  }
  [BOTTOM_TAB_ROUTE]: { screen: TabRoutesType; params: TabRoutesParamsType[TabRoutesType] } | {}
}

export type RoutesParamsType = NestedRoutesParamsType & TabRoutesParamsType & RootRoutesParamsType
export type RouteProps<T extends RoutesType> = RouteProp<RoutesParamsType, T>
export type BaseRouteProps = RouteProps<RoutesType>
export type NavigationProps<T extends RoutesType> = NativeStackNavigationProp<RoutesParamsType, T, NavigatorIds>
export type BaseNavigationProps = NavigationProps<RoutesType>
