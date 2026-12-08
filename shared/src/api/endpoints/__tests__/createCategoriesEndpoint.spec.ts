import { DateTime } from 'luxon'

import { createCategory } from '../../../testing/index.ts'
import { API_VERSION } from '../../constants/index.ts'
import mapCategoryJson from '../../mapping/mapCategoryJson.ts'
import CategoriesMapModel from '../../models/CategoriesMapModel.ts'
import CategoryModel from '../../models/CategoryModel.ts'
import createCategoriesEndpoint from '../createCategoriesEndpoint.ts'

jest.mock('../../mapping/mapCategoryJson')

describe('createCategoriesEndpoint', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const { mocked } = jest
  const baseUrl = 'https://example.com'
  const json = ['myFirstCategory', 'mySecondCategory', 'myThirdCategory']
  const params = {
    region: 'augsburg',
    language: 'fa',
  }
  const basePath = `/${params.region}/${params.language}`
  const rootCategory = new CategoryModel({
    id: -1,
    root: true,
    path: basePath,
    title: params.region,
    parentPath: '',
    content: '',
    thumbnail: '',
    order: -1,
    availableLanguages: {},
    lastUpdate: DateTime.fromMillis(0),
    publishedAt: DateTime.fromMillis(0),
    organization: null,
    embeddedOffers: [],
    slugHistory: [],
  })
  const endpoint = createCategoriesEndpoint(baseUrl)

  it('should map params to url', () => {
    expect(endpoint.mapParamsToUrl(params)).toBe(
      `${baseUrl}/api/${API_VERSION}/${params.region}/${params.language}/pages/`,
    )
  })

  it('should map json to category', () => {
    const categories = [1, 2, 3].map(id => createCategory({ id, parentPath: basePath }))

    mocked(mapCategoryJson)
      .mockImplementationOnce(() => categories[0]!)
      .mockImplementationOnce(() => categories[1]!)
      .mockImplementationOnce(() => categories[2]!)

    categories.push(rootCategory)
    const mapModel = new CategoriesMapModel(categories)
    expect(endpoint.mapResponse(json, params)).toEqual(mapModel)
    expect(mapCategoryJson).toHaveBeenCalledTimes(3)
    expect(mapCategoryJson).toHaveBeenCalledWith('myFirstCategory', basePath)
    expect(mapCategoryJson).toHaveBeenCalledWith('mySecondCategory', basePath)
    expect(mapCategoryJson).toHaveBeenCalledWith('myThirdCategory', basePath)
  })
})
