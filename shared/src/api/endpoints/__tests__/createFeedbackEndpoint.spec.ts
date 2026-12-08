import { RATING_NEGATIVE, RATING_POSITIVE } from '../../../constants/index.ts'
import {
  CATEGORIES_ROUTE,
  CHAT_ROUTE,
  IMPRINT_ROUTE,
  IMAGE_VIEW_ROUTE,
  EVENTS_ROUTE,
  LANGUAGES_ROUTE,
  NEWS_ROUTE,
  OPEN_SOURCE_ROUTE,
  PDF_VIEW_ROUTE,
  PLACES_ROUTE,
  REGIONS_ROUTE,
  SEARCH_ROUTE,
  SETTINGS_ROUTE,
} from '../../../routes/index.ts'
import { API_VERSION } from '../../constants/index.ts'
import createFeedbackEndpoint, { ApiFeedbackTypes } from '../createFeedbackEndpoint.ts'

describe('feedback', () => {
  const baseUrl = 'https://integreat-api-url.de'
  const feedback = createFeedbackEndpoint(baseUrl)

  it('should map params to url', () => {
    expect(
      feedback.mapParamsToUrl({
        region: 'augsburg',
        language: 'de',
        comment: '',
        contactMail: '',
        routeName: CATEGORIES_ROUTE,
        rating: RATING_POSITIVE,
      }),
    ).toBe(`https://integreat-api-url.de/api/${API_VERSION}/augsburg/de/feedback/categories/`)
  })

  it('should create the correct feedback endpoint', () => {
    expect(
      feedback.mapParamsToUrl({
        region: 'augsburg',
        language: 'de',
        comment: '',
        contactMail: '',
        routeName: CATEGORIES_ROUTE,
        rating: RATING_POSITIVE,
        slug: `willkommen`,
      }),
    ).toBe(`https://integreat-api-url.de/api/${API_VERSION}/augsburg/de/feedback/page/`)
  })

  it('should map the params to the body', () => {
    const formData = new FormData()
    formData.append('rating', 'up')
    formData.append('comment', 'comment    Kontaktadresse: Keine Angabe')
    formData.append('query', 'query full')
    formData.append('category', 'Inhalte')
    expect(feedback.mapParamsToBody).not.toBeNull()
    expect(feedback.mapParamsToBody).toBeDefined()

    expect(
      feedback.mapParamsToBody!({
        region: 'augsburg',
        language: 'de',
        rating: RATING_POSITIVE,
        routeName: CATEGORIES_ROUTE,
        comment: 'comment',
        contactMail: '',
        query: 'query full',
      }),
    ).toEqual(formData)
  })

  it('should map negative rating', () => {
    const formData = new FormData()
    formData.append('rating', 'down')
    formData.append('comment', '    Kontaktadresse: Keine Angabe')
    formData.append('category', 'Inhalte')
    expect(feedback.mapParamsToBody).not.toBeNull()
    expect(feedback.mapParamsToBody).toBeDefined()

    expect(
      feedback.mapParamsToBody!({
        region: 'augsburg',
        language: 'de',
        rating: RATING_NEGATIVE,
        routeName: CATEGORIES_ROUTE,
        comment: '',
        contactMail: '',
        query: '',
      }),
    ).toEqual(formData)
  })

  it('should map no rating', () => {
    const formData = new FormData()
    formData.append('comment', '    Kontaktadresse: Keine Angabe')
    formData.append('category', 'Inhalte')
    expect(feedback.mapParamsToBody).not.toBeNull()
    expect(feedback.mapParamsToBody).toBeDefined()

    expect(
      feedback.mapParamsToBody!({
        region: 'augsburg',
        language: 'de',
        rating: null,
        routeName: CATEGORIES_ROUTE,
        comment: '',
        contactMail: '',
        query: '',
      }),
    ).toEqual(formData)
  })

  it.each`
    route               | props                            | feedbackType
    ${CATEGORIES_ROUTE} | ${{}}                            | ${ApiFeedbackTypes.Categories}
    ${CATEGORIES_ROUTE} | ${{ slug: 'willkommen' }}        | ${ApiFeedbackTypes.Page}
    ${EVENTS_ROUTE}     | ${{}}                            | ${ApiFeedbackTypes.Events}
    ${EVENTS_ROUTE}     | ${{ slug: '1234' }}              | ${ApiFeedbackTypes.Event}
    ${IMPRINT_ROUTE}    | ${{}}                            | ${ApiFeedbackTypes.Imprint}
    ${PLACES_ROUTE}     | ${{ slug: '1234' }}              | ${ApiFeedbackTypes.Place}
    ${PLACES_ROUTE}     | ${{}}                            | ${ApiFeedbackTypes.Map}
    ${SEARCH_ROUTE}     | ${{ query: 'query ' }}           | ${ApiFeedbackTypes.Search}
    ${SEARCH_ROUTE}     | ${{ query: '', searchTerm: '' }} | ${ApiFeedbackTypes.Categories}
    ${NEWS_ROUTE}       | ${{}}                            | ${ApiFeedbackTypes.Categories}
    ${SETTINGS_ROUTE}   | ${{}}                            | ${ApiFeedbackTypes.Categories}
  `(
    'should successfully request feedback for $feedbackType if rating was set',
    async ({ route, props, feedbackType }) => {
      const url = feedback.mapParamsToUrl({
        region: 'augsburg',
        language: 'de',
        rating: RATING_POSITIVE,
        routeName: route,
        comment: 'comment',
        contactMail: '',
        query: 'query',
        searchTerm: 'query full',
        ...props,
      })
      expect(url).toBe(`https://integreat-api-url.de/api/${API_VERSION}/augsburg/de/feedback/${feedbackType}/`)
    },
  )

  it.each`
    route             | props            | category
    ${NEWS_ROUTE}     | ${{}}            | ${'Inhalte'}
    ${SETTINGS_ROUTE} | ${{}}            | ${'Technisches Feedback'}
    ${SEARCH_ROUTE}   | ${{ query: '' }} | ${'Inhalte'}
  `('should add the route to the comment for $route feedback', ({ route, props, category }) => {
    const formData = new FormData()
    formData.append('rating', 'up')
    formData.append('category', category)
    formData.append('comment', `comment    Kontaktadresse: Keine Angabe    Route: ${route}`)

    expect(
      feedback.mapParamsToBody!({
        region: 'augsburg',
        language: 'de',
        rating: RATING_POSITIVE,
        routeName: route,
        comment: 'comment',
        contactMail: '',
        ...props,
      }),
    ).toEqual(formData)
  })

  it.each`
    route                | region        | category
    ${CATEGORIES_ROUTE}  | ${'augsburg'} | ${'Inhalte'}
    ${EVENTS_ROUTE}      | ${'augsburg'} | ${'Inhalte'}
    ${PLACES_ROUTE}      | ${'augsburg'} | ${'Inhalte'}
    ${NEWS_ROUTE}        | ${'augsburg'} | ${'Inhalte'}
    ${IMPRINT_ROUTE}     | ${'augsburg'} | ${'Inhalte'}
    ${SEARCH_ROUTE}      | ${'augsburg'} | ${'Inhalte'}
    ${LANGUAGES_ROUTE}   | ${'augsburg'} | ${'Inhalte'}
    ${PDF_VIEW_ROUTE}    | ${'augsburg'} | ${'Inhalte'}
    ${IMAGE_VIEW_ROUTE}  | ${'augsburg'} | ${'Inhalte'}
    ${SETTINGS_ROUTE}    | ${'augsburg'} | ${'Technisches Feedback'}
    ${REGIONS_ROUTE}     | ${'augsburg'} | ${'Technisches Feedback'}
    ${OPEN_SOURCE_ROUTE} | ${'augsburg'} | ${'Technisches Feedback'}
    ${CATEGORIES_ROUTE}  | ${null}       | ${'Technisches Feedback'}
    ${SETTINGS_ROUTE}    | ${null}       | ${'Technisches Feedback'}
  `('should send $route feedback with region $region as $category', ({ route, region, category }) => {
    const body = feedback.mapParamsToBody!({
      region,
      language: 'de',
      rating: RATING_POSITIVE,
      routeName: route,
      comment: 'comment',
      contactMail: '',
    })

    expect(body).toEqual(expect.objectContaining({ formData: expect.objectContaining({ category }) }))
  })

  it('should send feedback without region to the fallback region', () => {
    expect(
      feedback.mapParamsToUrl({
        region: null,
        language: 'de',
        rating: RATING_POSITIVE,
        routeName: SETTINGS_ROUTE,
        comment: 'comment',
        contactMail: '',
      }),
    ).toBe(`https://integreat-api-url.de/api/${API_VERSION}/feedback/de/feedback/categories/`)
  })
})
