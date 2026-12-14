import { fireEvent } from '@testing-library/react-native'

import { CATEGORIES_ROUTE, FEEDBACK_ROUTE, RATING_NEGATIVE, RATING_POSITIVE, SEARCH_ROUTE } from 'shared'

import { RoutesParamsType } from '../../constants/NavigationTypes'
import { renderWithNavigator } from '../../testing/render'
import Feedback from '../Feedback'

const mockRequest = jest.fn()
jest.mock('shared/api/endpoints/createFeedbackEndpoint', () => ({
  ...jest.requireActual('shared/api/endpoints/createFeedbackEndpoint'),
  __esModule: true,
  default: () => ({ request: mockRequest }),
}))
jest.mock('../../utils/sentry')

describe('Feedback', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const regionCode = 'augsburg'
  const language = 'de'

  const renderFeedback = (params: Partial<RoutesParamsType[typeof FEEDBACK_ROUTE]> = {}) =>
    renderWithNavigator(FEEDBACK_ROUTE, Feedback, {}, { routeName: CATEGORIES_ROUTE, language, regionCode, ...params })

  it('should disable send until feedback is given and the privacy policy is accepted', async () => {
    const { getByText } = await renderFeedback()

    expect(getByText('common:actions.send')).toBeDisabled()
    expect(getByText('feedback:required')).toBeTruthy()

    await fireEvent.press(getByText('feedback:rating.useful'))
    expect(getByText('common:actions.send')).toBeDisabled()
    expect(getByText('common:privacy.required')).toBeTruthy()

    await fireEvent.press(getByText('common:privacy.confirmation'))
    expect(getByText('common:actions.send')).not.toBeDisabled()
  })

  it('should disable send again if the rating is deselected', async () => {
    const { getByText } = await renderFeedback()
    await fireEvent.press(getByText('common:privacy.confirmation'))

    await fireEvent.press(getByText('feedback:rating.useful'))
    expect(getByText('common:actions.send')).not.toBeDisabled()

    await fireEvent.press(getByText('feedback:rating.useful'))
    expect(getByText('common:actions.send')).toBeDisabled()
  })

  it('should send a rating and show the thanks message', async () => {
    const { getByText, findByText } = await renderFeedback({ slug: 'willkommen' })
    await fireEvent.press(getByText('common:privacy.confirmation'))
    await fireEvent.press(getByText('feedback:rating.useful'))
    await fireEvent.press(getByText('common:actions.send'))

    expect(await findByText('feedback:thanks.description')).toBeTruthy()
    expect(mockRequest).toHaveBeenCalledTimes(1)
    expect(mockRequest).toHaveBeenCalledWith({
      routeName: CATEGORIES_ROUTE,
      region: regionCode,
      language,
      comment: '',
      contactMail: '',
      query: undefined,
      slug: 'willkommen',
      rating: RATING_POSITIVE,
    })
  })

  it('should send a comment and contact mail without rating', async () => {
    const { getByText, findByText, getAllByDisplayValue } = await renderFeedback({ regionCode: null })
    await fireEvent.press(getByText('common:privacy.confirmation'))
    const [commentField, emailField] = getAllByDisplayValue('')
    await fireEvent.changeText(commentField!, 'my comment')
    await fireEvent.changeText(emailField!, 'test@example.com')
    await fireEvent.press(getByText('common:actions.send'))

    expect(await findByText('feedback:thanks.description')).toBeTruthy()
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({ region: null, comment: 'my comment', contactMail: 'test@example.com', rating: null }),
    )
  })

  it('should show the search term instead of the rating for search feedback', async () => {
    const { getByText, queryByText, getByDisplayValue, findByText } = await renderFeedback({
      routeName: SEARCH_ROUTE,
      query: 'zeugnis',
      rating: RATING_NEGATIVE,
    })

    expect(queryByText('feedback:rating.useful')).toBeNull()
    await fireEvent.changeText(getByDisplayValue('zeugnis'), 'zeugnisübergabe')
    await fireEvent.press(getByText('common:privacy.confirmation'))
    await fireEvent.press(getByText('common:actions.send'))

    expect(await findByText('feedback:thanks.description')).toBeTruthy()
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({ routeName: SEARCH_ROUTE, query: 'zeugnisübergabe', rating: RATING_NEGATIVE }),
    )
  })

  it('should show an error if sending fails', async () => {
    mockRequest.mockRejectedValueOnce(new Error('failed'))
    const { getByText, findByText } = await renderFeedback()
    await fireEvent.press(getByText('common:privacy.confirmation'))
    await fireEvent.press(getByText('feedback:rating.notUseful'))
    await fireEvent.press(getByText('common:actions.send'))

    expect(await findByText('error:unknownError')).toBeTruthy()
    expect(getByText('common:actions.send')).not.toBeDisabled()
  })
})
