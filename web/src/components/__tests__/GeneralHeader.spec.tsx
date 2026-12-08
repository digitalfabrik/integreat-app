import { fireEvent } from '@testing-library/react'
import React from 'react'

import { MAIN_IMPRINT_ROUTE, RATING_POSITIVE } from 'shared'

import { RoutePatterns } from '../../routes'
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

  it('should send feedback without a region', () => {
    const { getByLabelText, getByText } = renderRoute(<Layout header={<GeneralHeader languageCode='de' />} />, {
      pathname: `/${MAIN_IMPRINT_ROUTE}/de`,
      routePattern: RoutePatterns[MAIN_IMPRINT_ROUTE],
    })

    fireEvent.click(getByLabelText('common:labels.menu'))
    fireEvent.click(getByText('feedback:title'))
    fireEvent.click(getByText('feedback:rating.useful'))
    getByText('common:privacy.confirmation').click()
    fireEvent.click(getByText('common:actions.send'))

    expect(mockRequest).toHaveBeenCalledTimes(1)
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({ routeName: MAIN_IMPRINT_ROUTE, region: null, language: 'de', rating: RATING_POSITIVE }),
    )
  })
})
