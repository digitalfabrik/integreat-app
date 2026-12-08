import { fireEvent } from '@testing-library/react'
import React from 'react'

import { MAIN_IMPRINT_ROUTE, RATING_POSITIVE } from 'shared'

import { regionContentPattern, RoutePatterns } from '../../routes'
import { renderRoute } from '../../testing/render'
import GeneralHeader from '../GeneralHeader'
import Layout from '../Layout'

const mockRequest = jest.fn()
jest.mock('shared/api/endpoints/createFeedbackEndpoint', () => ({
  ...jest.requireActual('shared/api/endpoints/createFeedbackEndpoint'),
  __esModule: true,
  default: () => ({ request: mockRequest }),
}))

describe('GeneralHeader', () => {
  beforeEach(jest.clearAllMocks)

  const sendFeedback = (pathname: string, routePattern: string) => {
    const { getByLabelText, getByText } = renderRoute(<Layout header={<GeneralHeader languageCode='de' />} />, {
      pathname,
      routePattern,
    })

    fireEvent.click(getByLabelText('common:labels.menu'))
    fireEvent.click(getByText('feedback:title'))
    fireEvent.click(getByText('feedback:rating.useful'))
    getByText('common:privacy.confirmation').click()
    fireEvent.click(getByText('common:actions.send'))
  }

  it('should send feedback without a region', () => {
    sendFeedback(`/${MAIN_IMPRINT_ROUTE}/de`, RoutePatterns[MAIN_IMPRINT_ROUTE])

    expect(mockRequest).toHaveBeenCalledTimes(1)
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({ routeName: MAIN_IMPRINT_ROUTE, region: null, language: 'de', rating: RATING_POSITIVE }),
    )
  })

  it('should send feedback without a region on region error pages', () => {
    sendFeedback('/invalid/de', regionContentPattern)

    expect(mockRequest).toHaveBeenCalledTimes(1)
    expect(mockRequest).toHaveBeenCalledWith(expect.objectContaining({ region: null, language: 'de' }))
  })
})
