import { DateTime } from 'luxon'

// Never import the api barrel here: native's jest.setup loads shared/testing, which would cache its shared/api mock and break spec-level mocks
import { LOCAL_NEWS_SOURCE } from '../api/constants/index.ts'
import CategoryModel from '../api/models/CategoryModel.ts'
import ChatMessageModel from '../api/models/ChatMessageModel.ts'
import ContactModel from '../api/models/ContactModel.ts'
import DateModel from '../api/models/DateModel.ts'
import DocumentModel from '../api/models/DocumentModel.ts'
import EventModel from '../api/models/EventModel.ts'
import ExtendedDocumentModel from '../api/models/ExtendedDocumentModel.ts'
import FeaturedImageModel from '../api/models/FeaturedImageModel.ts'
import LanguageModel from '../api/models/LanguageModel.ts'
import LocationModel from '../api/models/LocationModel.ts'
import NewsModel from '../api/models/NewsModel.ts'
import OfferModel from '../api/models/OfferModel.ts'
import OpeningHoursModel from '../api/models/OpeningHoursModel.ts'
import OrganizationModel from '../api/models/OrganizationModel.ts'
import PlaceCategoryModel from '../api/models/PlaceCategoryModel.ts'
import PlaceModel from '../api/models/PlaceModel.ts'
import RegionModel from '../api/models/RegionModel.ts'
import SprungbrettJobModel from '../api/models/SprungbrettJobModel.ts'

type ModelParams<T extends abstract new (params: never) => unknown> = ConstructorParameters<T>[0]
type Overrides<T extends abstract new (params: never) => unknown> = Partial<ModelParams<T>>

// Fixed instead of DateTime.now() to keep snapshots stable
const DEFAULT_LAST_UPDATE = DateTime.fromISO('2024-01-01T00:00:00.000Z')
const DEFAULT_PUBLISHED_AT = DateTime.fromISO('2023-01-01T00:00:00.000Z')

export const createLanguage = ({
  code = 'de',
  name = 'Deutsch',
}: { code?: string; name?: string } = {}): LanguageModel => new LanguageModel(code, name)

export const createOrganization = (overrides: Overrides<typeof OrganizationModel> = {}): OrganizationModel =>
  new OrganizationModel({
    name: 'Tür an Tür',
    url: 'https://example.com',
    logo: 'https://example.com/logo.png',
    ...overrides,
  })

export const createOffer = (overrides: Overrides<typeof OfferModel> = {}): OfferModel =>
  new OfferModel({
    alias: 'sprungbrett',
    title: 'Sprungbrett',
    path: 'https://example.com/sprungbrett',
    thumbnail: 'https://example.com/sprungbrett.png',
    ...overrides,
  })

type LocationParams<T> = ModelParams<typeof LocationModel<T>>

const locationDefaults = {
  id: 1,
  name: 'Test Location',
  address: 'Test Street 1',
  town: 'Augsburg',
  postcode: '86150',
  country: 'Deutschland',
}

export const createLocation = (overrides: Partial<LocationParams<number>> = {}): LocationModel<number> =>
  new LocationModel({ ...locationDefaults, latitude: 48.369696, longitude: 10.892578, ...overrides })

export const createLocationWithoutCoordinates = (
  overrides: Partial<Omit<LocationParams<null>, 'latitude' | 'longitude'>> = {},
): LocationModel<null> => new LocationModel({ ...locationDefaults, latitude: null, longitude: null, ...overrides })

export const createDate = (overrides: Overrides<typeof DateModel> = {}): DateModel =>
  new DateModel({
    startDate: DateTime.fromISO('2030-01-01T10:00:00.000+01:00'),
    endDate: DateTime.fromISO('2030-01-01T12:00:00.000+01:00'),
    allDay: false,
    recurrenceRule: null,
    onlyWeekdays: false,
    ...overrides,
  })

export const createOpeningHours = (overrides: Overrides<typeof OpeningHoursModel> = {}): OpeningHoursModel =>
  new OpeningHoursModel({
    openAllDay: false,
    closedAllDay: false,
    timeSlots: [{ start: '08:00', end: '18:00', timezone: 'Europe/Berlin' }],
    appointmentOnly: false,
    ...overrides,
  })

export const createContact = (overrides: Overrides<typeof ContactModel> = {}): ContactModel =>
  new ContactModel({
    name: 'Maria Musterfrau',
    areaOfResponsibility: 'Bürgeramt',
    email: 'maria@musterfrau.de',
    phoneNumber: '030 1234567',
    website: 'https://maria-musterfrau.de',
    mobileNumber: '0170 1234567',
    ...overrides,
  })

export const createFeaturedImage = (overrides: Overrides<typeof FeaturedImageModel> = {}): FeaturedImageModel =>
  new FeaturedImageModel({
    description: null,
    thumbnail: { url: 'https://example.com/image-150x150.png', width: 150, height: 150 },
    medium: { url: 'https://example.com/image-300x300.png', width: 300, height: 300 },
    large: { url: 'https://example.com/image-1024x1024.png', width: 1024, height: 1024 },
    full: { url: 'https://example.com/image.png', width: 2048, height: 2048 },
    ...overrides,
  })

export const createRegion = (overrides: Overrides<typeof RegionModel> = {}): RegionModel => {
  const code = overrides.code ?? 'augsburg'
  const name = overrides.name ?? 'Stadt Augsburg'
  return new RegionModel({
    name,
    code,
    live: true,
    languages: [createLanguage({ code: 'de', name: 'Deutsch' }), createLanguage({ code: 'en', name: 'English' })],
    eventsEnabled: false,
    placesEnabled: false,
    localNewsEnabled: false,
    externalNewsEnabled: false,
    chatEnabled: false,
    bescheidCheckEnabled: false,
    sortingName: name,
    prefix: null,
    latitude: 48.369696,
    longitude: 10.892578,
    aliases: null,
    postalCodes: [],
    boundingBox: [10.7880103, 48.297834, 11.0174493, 48.447238],
    chatPrivacyPolicyUrl: null,
    ...overrides,
  })
}

export const createCategory = (overrides: Overrides<typeof CategoryModel> = {}): CategoryModel => {
  const id = overrides.id ?? 1
  const parentPath = overrides.parentPath ?? '/augsburg/de'
  return new CategoryModel({
    id,
    root: false,
    path: `${parentPath}/category-${id}`,
    title: `Category ${id}`,
    content: `Content of category ${id}`,
    thumbnail: null,
    parentPath,
    order: id,
    availableLanguages: {},
    lastUpdate: DEFAULT_LAST_UPDATE,
    publishedAt: DEFAULT_PUBLISHED_AT,
    organization: null,
    embeddedOffers: [],
    slugHistory: [],
    ...overrides,
  })
}

export const createRootCategory = (overrides: Overrides<typeof CategoryModel> = {}): CategoryModel =>
  createCategory({
    id: 0,
    root: true,
    path: '/augsburg/de',
    parentPath: '',
    title: 'augsburg',
    content: '',
    order: 0,
    ...overrides,
  })

export const createDocument = (overrides: Overrides<typeof DocumentModel> = {}): DocumentModel => {
  const id = overrides.id ?? 1
  return new DocumentModel({
    id,
    path: `/augsburg/de/document-${id}`,
    title: `Document ${id}`,
    content: `Content of document ${id}`,
    lastUpdate: DEFAULT_LAST_UPDATE,
    publishedAt: DEFAULT_PUBLISHED_AT,
    ...overrides,
  })
}

export const createExtendedDocument = (
  overrides: Overrides<typeof ExtendedDocumentModel> = {},
): ExtendedDocumentModel => {
  const id = overrides.id ?? 1
  return new ExtendedDocumentModel({
    id,
    path: `/augsburg/de/document-${id}`,
    title: `Document ${id}`,
    content: `Content of document ${id}`,
    thumbnail: null,
    availableLanguages: {},
    lastUpdate: DEFAULT_LAST_UPDATE,
    publishedAt: DEFAULT_PUBLISHED_AT,
    ...overrides,
  })
}

export const createEvent = (overrides: Overrides<typeof EventModel> = {}): EventModel => {
  const id = overrides.id ?? 1
  return new EventModel({
    id,
    path: `/augsburg/de/events/event-${id}`,
    title: `Event ${id}`,
    content: `Content of event ${id}`,
    excerpt: `Excerpt of event ${id}`,
    thumbnail: null,
    date: createDate(),
    location: createLocation(),
    meetingUrl: null,
    availableLanguages: {},
    lastUpdate: DEFAULT_LAST_UPDATE,
    publishedAt: DEFAULT_PUBLISHED_AT,
    featuredImage: null,
    placePath: null,
    ...overrides,
  })
}

export const createPlaceCategory = (overrides: Overrides<typeof PlaceCategoryModel> = {}): PlaceCategoryModel =>
  new PlaceCategoryModel({
    id: 10,
    name: 'Gastronomie',
    color: '#1DC6C6',
    icon: 'https://example.com/gastronomy.svg',
    iconName: 'gastronomy',
    ...overrides,
  })

export const createPlace = (overrides: Overrides<typeof PlaceModel> = {}): PlaceModel => {
  const id = overrides.id ?? 1
  const title = overrides.title ?? `Place ${id}`
  return new PlaceModel({
    id,
    path: `/augsburg/de/places/place-${id}`,
    title,
    content: `Content of place ${id}`,
    excerpt: `Excerpt of place ${id}`,
    metaDescription: null,
    thumbnail: null,
    availableLanguages: {},
    category: createPlaceCategory(),
    location: createLocation({ id, name: title }),
    lastUpdate: DEFAULT_LAST_UPDATE,
    publishedAt: DEFAULT_PUBLISHED_AT,
    temporarilyClosed: false,
    openingHours: null,
    appointmentUrl: null,
    contacts: [],
    organization: null,
    barrierFree: null,
    ...overrides,
  })
}

export const createNews = (overrides: Overrides<typeof NewsModel> = {}): NewsModel => {
  const id = overrides.id ?? 'local-1'
  return new NewsModel({
    id,
    title: `News ${id}`,
    content: `Content of news ${id}`,
    lastUpdate: DEFAULT_LAST_UPDATE,
    publishedAt: DEFAULT_PUBLISHED_AT,
    source: LOCAL_NEWS_SOURCE,
    availableLanguages: {},
    externalUrl: 'https://example.com/news',
    ...overrides,
  })
}

export const createChatMessage = (overrides: Overrides<typeof ChatMessageModel> = {}): ChatMessageModel => {
  const id = overrides.id ?? 1
  return new ChatMessageModel({
    id,
    content: `Message ${id}`,
    created: DEFAULT_LAST_UPDATE,
    userIsAuthor: true,
    automaticAnswer: false,
    ...overrides,
  })
}

export const createSprungbrettJob = (overrides: Overrides<typeof SprungbrettJobModel> = {}): SprungbrettJobModel => {
  const id = overrides.id ?? 1
  return new SprungbrettJobModel({
    id,
    title: `Job ${id}`,
    location: 'Augsburg',
    url: `https://example.com/jobs/${id}`,
    isEmployment: true,
    isApprenticeship: false,
    ...overrides,
  })
}
