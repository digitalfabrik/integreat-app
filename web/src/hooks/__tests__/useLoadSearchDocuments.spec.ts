import { renderHook } from '@testing-library/react'

import { CategoriesMapModel } from 'shared/api'
import { createCategory, createEvent, createPlace, createRootCategory } from 'shared/testing'

import {
  mockUseQueryFromEndpointLoading,
  mockUseQueryFromEndpointOnceWithData,
  mockUseQueryFromEndpointWithError,
} from '../../testing/mockUseQueryFromEndpoint'
import useLoadSearchDocuments from '../useLoadSearchDocuments'

jest.mock('../useQueryFromEndpoint')

describe('useLoadSearchDocuments', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const regionCode = 'augsburg'
  const languageCode = 'en'
  const rootCategory = createRootCategory({ path: `/${regionCode}/${languageCode}` })
  const subCategories = [1, 2].map(id => createCategory({ id, parentPath: rootCategory.path }))
  const categories = new CategoriesMapModel([rootCategory, ...subCategories])
  const events = [1, 2].map(id => createEvent({ id }))
  const locations = [1, 2, 3].map(id => createPlace({ id }))

  it('should return the correct results', () => {
    mockUseQueryFromEndpointOnceWithData(categories)
    mockUseQueryFromEndpointOnceWithData(events)
    mockUseQueryFromEndpointOnceWithData(locations)
    const { result } = renderHook(() => useLoadSearchDocuments({ regionCode, languageCode, cmsApiBaseUrl: '' }))
    const { data } = result.current
    expect(data).toEqual([...subCategories, ...events, ...locations])
  })

  it('should handle loading', () => {
    mockUseQueryFromEndpointOnceWithData(categories)
    mockUseQueryFromEndpointLoading({ data: events })
    mockUseQueryFromEndpointOnceWithData(locations)
    const { result } = renderHook(() => useLoadSearchDocuments({ regionCode, languageCode, cmsApiBaseUrl: '' }))
    const { loading } = result.current
    expect(loading).toBe(true)
  })

  it('should handle an error', () => {
    mockUseQueryFromEndpointOnceWithData(categories)
    mockUseQueryFromEndpointOnceWithData(events)
    const errorMessage = 'no places found'
    mockUseQueryFromEndpointWithError(errorMessage)
    const { result } = renderHook(() => useLoadSearchDocuments({ regionCode, languageCode, cmsApiBaseUrl: '' }))
    const { error } = result.current
    expect(error).toStrictEqual(new Error(errorMessage))
  })
})
