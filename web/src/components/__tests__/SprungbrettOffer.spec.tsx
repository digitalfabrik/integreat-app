import { RenderResult } from '@testing-library/react'
import React from 'react'

import { createOffer, createSprungbrettJob } from 'shared/testing'

import useQueryFromEndpoint from '../../hooks/useQueryFromEndpoint'
import { mockUseQueryFromEndpointWithError } from '../../testing/mockUseQueryFromEndpoint'
import { renderWithRouterAndTheme } from '../../testing/render'
import SprungbrettOffer from '../SprungbrettOffer'

jest.mock('../../hooks/useQueryFromEndpoint')

describe('SprungbrettOffer', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })
  const { mocked } = jest

  const sprungbrettOffer = createOffer({ alias: 'sprungbrett', title: 'Sprungbrett' })
  const sprungbrettJobs = [
    createSprungbrettJob({ id: 0, title: 'WebDeveloper', isEmployment: true, isApprenticeship: true }),
    createSprungbrettJob({ id: 1, title: 'BackendDeveloper', isEmployment: true, isApprenticeship: false }),
    createSprungbrettJob({ id: 2, title: 'Freelancer', isEmployment: false, isApprenticeship: true }),
  ]
  const returnValue = {
    data: sprungbrettJobs,
    loading: false,
    error: null,
    refresh: jest.fn,
  }

  const renderSprungbrett = (): RenderResult =>
    renderWithRouterAndTheme(<SprungbrettOffer sprungbrettOffer={sprungbrettOffer} />)

  it('should render list sprungbrett jobs', () => {
    mocked(useQueryFromEndpoint).mockImplementation(() => returnValue as never)

    const { getByText } = renderSprungbrett()

    sprungbrettJobs.forEach(sprungbrettJob => {
      expect(getByText(sprungbrettJob.title)).toBeTruthy()
    })
  })

  it('should render error when loading fails', () => {
    const errorMessage = 'Offers are not available!'
    mockUseQueryFromEndpointWithError(errorMessage)

    const { getByText } = renderSprungbrett()

    expect(getByText(`error:unknownError`)).toBeTruthy()
  })
})
