import { RATING_NEGATIVE, RATING_POSITIVE } from '../../../constants/index.ts'
import {
  CATEGORIES_ROUTE,
  IMPRINT_ROUTE,
  EVENTS_ROUTE,
  PLACES_ROUTE,
  SEARCH_ROUTE,
  NEWS_ROUTE,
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
    route             | props
    ${NEWS_ROUTE}     | ${{}}
    ${SETTINGS_ROUTE} | ${{}}
    ${SEARCH_ROUTE}   | ${{ query: '', searchTerm: '' }}
  `('should add the route to the comment for $route feedback', ({ route, props }) => {
    const formData = new FormData()
    formData.append('rating', 'up')
    formData.append('category', 'Inhalte')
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

  it('should send feedback without region to the fallback region and forward it as technical feedback', () => {
    const params = {
      region: null,
      language: 'de',
      rating: RATING_POSITIVE,
      routeName: CATEGORIES_ROUTE,
      comment: 'comment',
      contactMail: '',
    }
    const formData = new FormData()
    formData.append('rating', 'up')
    formData.append('category', 'Technisches Feedback')
    formData.append('comment', 'comment    Kontaktadresse: Keine Angabe')

    expect(feedback.mapParamsToUrl(params)).toBe(
      `https://integreat-api-url.de/api/${API_VERSION}/feedback/de/feedback/categories/`,
    )
    expect(feedback.mapParamsToBody!(params)).toEqual(formData)
  })
})
