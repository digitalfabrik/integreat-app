import { NewsSource } from './constants/index.ts'

export type JsonAvailableLanguagesType = Record<
  string,
  {
    id: number
    url: string
    path: string
  }
>

export type JsonLocationType<T> = {
  id: T
  name: string
  address: string
  town: string
  postcode: string
  country: string
  latitude: T
  longitude: T
}

export type JsonOpeningHoursType = {
  allDay: boolean
  closed: boolean
  timeSlots: TimeSlot[]
  appointmentOnly: boolean
}

export type JsonPlaceCategoryType = {
  id: number
  name: string
  color: string
  icon: string
  icon_url: string
}

type JsonFeaturedImageInstanceType = {
  url: string
  width: number
  height: number
}

type JsonFeaturedImageType = {
  description: string
  mimetype: string
  thumbnail: [JsonFeaturedImageInstanceType]
  medium: [JsonFeaturedImageInstanceType]
  large: [JsonFeaturedImageInstanceType]
  full: [JsonFeaturedImageInstanceType]
}

type JsonEventInfoType = {
  id: number
  start: string
  end: string
  all_day: boolean
  only_weekdays: boolean
}

export type OrganizationType = {
  name: string
  website: string
  logo: string
} | null

export type JsonCategoryType = {
  id: number
  url: string
  path: string
  title: string
  last_updated: string
  published_at: string
  excerpt: string
  content: string
  available_languages: JsonAvailableLanguagesType
  thumbnail: string | null
  parent: {
    id: number
    url: string | null
    path: string | null
  }
  order: number
  organization: OrganizationType
  embedded_offers: JsonOfferType[]
  slug_history: string[]
}

export type JsonChatMessageType = {
  id: number
  content: string
  created_at: string
  user_is_author: boolean
  automatic_answer: boolean
}

export type JsonChatMessagesType = {
  chatbot_typing: boolean
  messages: JsonChatMessageType[]
  ticket_url: string
}

export type JsonBescheidCheckStageType = {
  stage: 'ocr' | 'translate' | 'classify' | 'extraction'
}

export type JsonBescheidCheckErrorType = {
  reason: string
}

type JsonBescheidCheckClassificationType = {
  type: string
  confidence: number
  reason: string
}

type JsonBescheidCheckExplanationType = {
  title: string
  content: string
  url: string
}

type JsonBescheidCheckCounselingType = {
  question: string
  counseling_name: string
  region: string
}

export type JsonBescheidCheckPageType = {
  page_no: number
  original_html: string
  translated_html: string
}

type JsonBescheidCheckExtractedDataType = {
  topic?: string | null
  required_action?: string | null
  deadline_date?: string | null
  deadline_text?: string | null
}

export type JsonBescheidCheckResultType = {
  classification: JsonBescheidCheckClassificationType
  extracted_data: JsonBescheidCheckExtractedDataType
  source_language: string
  target_language: string
  explanation: JsonBescheidCheckExplanationType | null
  counseling: JsonBescheidCheckCounselingType | null
  pages: JsonBescheidCheckPageType[]
}

type JsonExtractAnswerSuccessType = {
  status: 'success'
  answer: string
}

type JsonExtractAnswerErrorType = {
  status: 'error'
  message: string
}

export type JsonExtractAnswerType = JsonExtractAnswerSuccessType | JsonExtractAnswerErrorType

export type JsonImprintType = JsonCategoryType

type JsonContactType = {
  name: string | null
  area_of_responsibility: string | null
  email: string | null
  phone_number: string | null
  website: string | null
  mobile_number: string | null
  opening_hours?: JsonOpeningHoursType[] | null
}

export type JsonPlaceType = {
  id: number
  url: string
  path: string
  title: string
  last_updated: string
  published_at: string
  excerpt: string
  meta_description: string | null
  content: string
  available_languages: JsonAvailableLanguagesType
  thumbnail: string | null
  location: JsonLocationType<number>
  temporarily_closed: boolean
  opening_hours: JsonOpeningHoursType[] | null
  appointment_url: string | null
  category: JsonPlaceCategoryType
  contacts: JsonContactType[]
  organization: OrganizationType
  barrier_free: boolean | null
}

export type JsonEventType = {
  id: number
  url: string
  path: string
  title: string
  last_updated: string
  published_at: string
  excerpt: string
  content: string
  available_languages: JsonAvailableLanguagesType
  thumbnail: string | null
  event: JsonEventInfoType
  location: JsonLocationType<number | null>
  featured_image: JsonFeaturedImageType | null | undefined
  recurrence_rule?: string | null
  location_path: string | null
  meeting_url: string | null
}

export type JsonNewsType = {
  id: string
  title: string
  content: string
  display_date: string
  published_at: string
  source: NewsSource
  externalUrl: string
  available_languages: Record<string, { id: string }> | null
}

export type JsonOfferPostType = {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  'zammad-url': string | undefined
}

export type JsonOfferType = {
  alias: string
  name: string
  url: string
  thumbnail: string
  post?: JsonOfferPostType | null
}

export type JsonSprungbrettJobType = {
  title: string
  zip: string
  city: string
  url: string
  employment: string
  apprenticeship: string
}

export type JsonLanguageType = {
  code: string
  native_name: string
}

export type JsonRegionType = {
  name: string
  path: string
  live: boolean
  languages: JsonLanguageType[]
  name_without_prefix: string
  prefix: string | null
  latitude: number
  longitude: number
  aliases: Record<string, { longitude: number; latitude: number }> | null
  bounding_box: [[number, number], [number, number]]
  zammad_privacy_policy: string | null
  events: boolean
  pois: boolean
  push_notifications: boolean
  external_news: boolean
  is_chat_enabled: boolean
  bescheidcheck: boolean
}

export type TimeSlot = {
  end: string
  start: string
  timezone: string
}

export type JsonCounselingQuestionType = {
  question: string
  question_language: string
  counseling_name: string
  bescheid_type: string
  age: number | null
  status: string
}

export type JsonCounselingDetailType = {
  source: string
  title?: string | null
}

export type JsonCounselingAnswerType = {
  status?: string
  message?: string
  answer?: string
  automatic_answers?: boolean
  details?: JsonCounselingDetailType[]
}
