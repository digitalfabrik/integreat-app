import { Rating, RATING_NEGATIVE, RATING_POSITIVE } from '../../constants/index.ts'
import { CATEGORIES_ROUTE, IMPRINT_ROUTE, EVENTS_ROUTE, PLACES_ROUTE, SEARCH_ROUTE } from '../../routes/index.ts'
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

const DEFAULT_FEEDBACK_CATEGORY = 'Inhalte'
const FORWARD_FEEDBACK_CATEGORY = 'Technisches Feedback'
const FALLBACK_FEEDBACK_REGION = 'feedback'

export type ParamsType = {
  routeName: string
  region: string | null
  language: string
  comment: string
  contactMail: string
  query?: string
  slug?: string
  searchTerm?: string
  rating: Rating | null
}

const getFeedbackType = ({ routeName, slug, query, searchTerm }: ParamsType): ApiFeedbackType | null => {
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
      // The cms rejects search feedback without a query
      return searchTerm || query ? ApiFeedbackTypes.Search : null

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
      const { rating, comment, contactMail, query, searchTerm, slug, region, routeName } = params
      const formData = new FormData()

      if (rating === RATING_POSITIVE) {
        formData.append('rating', API_RATING_POSITIVE)
      }

      if (rating === RATING_NEGATIVE) {
        formData.append('rating', API_RATING_NEGATIVE)
      }

      const queryWithSearchTerm = searchTerm || query
      if (queryWithSearchTerm) {
        formData.append('query', queryWithSearchTerm)
      }

      if (slug) {
        formData.append('slug', slug)
      }

      // If there is no region selected, we send the feedback to a dummy feedback region and forward it to the Netzwerkverwaltung by setting the right category
      formData.append('category', region ? DEFAULT_FEEDBACK_CATEGORY : FORWARD_FEEDBACK_CATEGORY)

      // The CMS does not store the route for unmapped feedback types, so we add it to the comment for context
      const routeInformation = getFeedbackType(params) === null ? `    Route: ${routeName}` : ''
      const fullComment = `${comment}    Kontaktadresse: ${contactMail || 'Keine Angabe'}${routeInformation}`
      formData.append('comment', fullComment)

      return formData
    })
    .withMapper(() => ({}))
    .build()
