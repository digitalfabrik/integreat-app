import { fireEvent } from '@testing-library/react-native'
import React from 'react'

import { RATING_NEGATIVE, SEARCH_ROUTE } from 'shared'

import render from '../../testing/render'
import SearchFeedback from '../SearchFeedback'

const mockRequest = jest.fn()
jest.mock('shared/api/endpoints/createFeedbackEndpoint', () => ({
  ...jest.requireActual('shared/api/endpoints/createFeedbackEndpoint'),
  __esModule: true,
  default: () => ({ request: mockRequest }),
}))
jest.mock('../../utils/sentry')

describe('SearchFeedback', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const regionCode = 'augsburg'
  const language = 'de'
  const query = 'gesundheitsversicherung'

  const renderSearchFeedback = ({ hasResults = false, isChatEnabled = false } = {}) =>
    render(
      <SearchFeedback
        language={language}
        regionCode={regionCode}
        query={query}
        hasResults={hasResults}
        isChatEnabled={isChatEnabled}
      />,
    )

  it.each([true, false])(
    'should send negative feedback and show the thanks banner if hasResults is %s',
    async hasResults => {
      const { getByText, findByText } = await renderSearchFeedback({ hasResults })

      await fireEvent.press(getByText('feedback:search.informUs'))

      expect(await findByText('feedback:thanks.title')).toBeDefined()
      expect(mockRequest).toHaveBeenCalledTimes(1)
      expect(mockRequest).toHaveBeenCalledWith({
        routeName: SEARCH_ROUTE,
        rating: RATING_NEGATIVE,
        region: regionCode,
        language,
        comment: '',
        contactMail: '',
        query,
      })
    },
  )

  it('should show a different title depending on whether there are results', async () => {
    const { getByText } = await renderSearchFeedback({ hasResults: true })
    expect(getByText('feedback:search.informationNotFound')).toBeDefined()
  })

  it('should allow retrying after a failed request', async () => {
    mockRequest.mockRejectedValueOnce(new Error('failed'))
    const { getByText, findByText, getByLabelText, queryByText } = await renderSearchFeedback()

    await fireEvent.press(getByText('feedback:search.informUs'))
    expect(await findByText('error:unknownError')).toBeDefined()
    expect(queryByText('feedback:search.informUs')).toBeNull()

    await fireEvent.press(getByLabelText('common:actions.close'))
    expect(getByText('feedback:search.informUs')).toBeDefined()
  })

  it('should show the chat option if chat is enabled', async () => {
    const { getByText } = await renderSearchFeedback({ isChatEnabled: true })
    expect(getByText(/feedback:search.options.askChat/)).toBeTruthy()
  })

  it('should hide the chat option if chat is disabled', async () => {
    const { queryByText } = await renderSearchFeedback({ isChatEnabled: false })
    expect(queryByText(/feedback:search.options.askChat/)).toBeNull()
  })
})
