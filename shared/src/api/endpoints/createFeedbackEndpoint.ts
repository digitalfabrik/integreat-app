import { Rating, RATING_NEGATIVE, RATING_POSITIVE } from '../../constants/index.ts'
import {
  CATEGORIES_ROUTE,
  IMPRINT_ROUTE,
  IMAGE_VIEW_ROUTE,
  EVENTS_ROUTE,
  NEWS_ROUTE,
  PDF_VIEW_ROUTE,
  PLACES_ROUTE,
  SEARCH_ROUTE,
  LANGUAGES_ROUTE,
} from '../../routes/index.ts'
import Endpoint from '../Endpoint.ts'
import EndpointBuilder from '../EndpointBuilder.ts'
import { API_VERSION } from '../constants/index.ts'

export const FEEDBACK_ENDPOINT_NAME = 'categoriesFeedback'
const API_RATING_POSITIVE = 'up'
const API_RATING_NEGATIVE = 'down'

export const ApiFeedbackTypes = {
  Page: 'page',
  Categories: 'categories',
  Search: 'search',
  Event: 'event',
  Events: 'events',
  Imprint: 'imprint-page',
  Place: 'poi',
  Map: 'map',
}

type ApiFeedbackType = (typeof ApiFeedbackTypes)[keyof typeof ApiFeedbackTypes]

const FALLBACK_FEEDBACK_REGION = 'feedback'

const DEFAULT_FEEDBACK_CATEGORY = 'Inhalte'
const FORWARD_FEEDBACK_CATEGORY = 'Technisches Feedback'

const REGION_CONTENT_ROUTES: string[] = [
  CATEGORIES_ROUTE,
  EVENTS_ROUTE,
  PLACES_ROUTE,
  NEWS_ROUTE,
  IMPRINT_ROUTE,
  SEARCH_ROUTE,
  LANGUAGES_ROUTE,
  PDF_VIEW_ROUTE,
  IMAGE_VIEW_ROUTE,
]

export type ParamsType = {
  routeName: string
  region: string | null
  language: string
  comment: string
  contactMail: string
  query?: string
  slug?: string
  rating: Rating | null
}

const getFeedbackType = ({ routeName, slug, query }: ParamsType): ApiFeedbackType | null => {
  switch (routeName) {
    case EVENTS_ROUTE:
      return slug ? ApiFeedbackTypes.Event : ApiFeedbackTypes.Events

    case IMPRINT_ROUTE:
      return ApiFeedbackTypes.Imprint

    case PLACES_ROUTE:
      return slug ? ApiFeedbackTypes.Place : ApiFeedbackTypes.Map

    case CATEGORIES_ROUTE:
      return slug ? ApiFeedbackTypes.Page : ApiFeedbackTypes.Categories

    case SEARCH_ROUTE:
      // The CMS rejects search feedback without a query
      return query ? ApiFeedbackTypes.Search : null

    default:
      return null
  }
}

export default (baseUrl: string): Endpoint<ParamsType, Record<string, never>> =>
  new EndpointBuilder<ParamsType, Record<string, never>>(FEEDBACK_ENDPOINT_NAME)
    .withParamsToUrlMapper(params => {
      const { region, language } = params
      const feedbackType = getFeedbackType(params) ?? ApiFeedbackTypes.Categories

      return `${baseUrl}/api/${API_VERSION}/${region ?? FALLBACK_FEEDBACK_REGION}/${language}/feedback/${feedbackType}/`
    })
    .withParamsToBodyMapper((params: ParamsType): FormData => {
      const { rating, comment, contactMail, query, slug, region, routeName } = params
      const formData = new FormData()

      if (rating === RATING_POSITIVE) {
        formData.append('rating', API_RATING_POSITIVE)
      }

      if (rating === RATING_NEGATIVE) {
        formData.append('rating', API_RATING_NEGATIVE)
      }

      if (query) {
        formData.append('query', query)
      }

      if (slug) {
        formData.append('slug', slug)
      }

      // Feedback not about region content is forwarded to the Netzwerkverwaltung by the category
      const isRegionContentFeedback = region !== null && REGION_CONTENT_ROUTES.includes(routeName)
      formData.append('category', isRegionContentFeedback ? DEFAULT_FEEDBACK_CATEGORY : FORWARD_FEEDBACK_CATEGORY)

      const routeInformation = region === null || getFeedbackType(params) === null ? `    Route: ${routeName}` : ''
      const fullComment = `${comment}    Kontaktadresse: ${contactMail || 'Keine Angabe'}${routeInformation}`
      formData.append('comment', fullComment)

      return formData
    })
    .withMapper(() => ({}))
    .build()
