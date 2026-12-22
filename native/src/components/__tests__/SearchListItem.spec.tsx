import { fireEvent } from '@testing-library/react-native'
import React from 'react'
import type { TestInstance } from 'test-renderer'

import { CATEGORIES_ROUTE, NewsRouteType, parseHTML } from 'shared'
import { createCategory } from 'shared/testing'

import useNavigate from '../../hooks/useNavigate'
import createNavigationScreenPropMock from '../../testing/createNavigationPropMock'
import render from '../../testing/render'
import SearchListItem from '../SearchListItem'

jest.mock('styled-components')

jest.mock('../CategoryListItem', () => ({
  CategoryThumbnail: jest.fn(() => null),
}))
jest.mock('../../hooks/useNavigate')

describe('SearchListItem', () => {
  const languageCode = 'de'
  const category = createCategory({
    title: 'Category with id 0',
    content: '<h1>Page of Category 0</h1> <p>This is a sample page</p>',
  })
  const contentWithoutHtml = parseHTML(category.content)

  beforeEach(() => {
    jest.clearAllMocks()
  })
  const navigation = createNavigationScreenPropMock<NewsRouteType>()
  const navigateTo = jest.fn()
  const { mocked } = jest
  mocked(useNavigate).mockImplementation(() => ({ navigateTo, navigation }))

  const assertHighlighting = (element: TestInstance, highlighted: boolean) =>
    highlighted
      ? expect(element).toHaveStyle({ fontWeight: 'bold' })
      : expect(element).not.toHaveStyle({ fontWeight: 'bold' })

  const renderSearchListItem = (query: string) =>
    render(
      <SearchListItem
        contentWithoutHtml={contentWithoutHtml}
        query={query}
        language={languageCode}
        title={category.title}
        path={category.path}
        type={CATEGORIES_ROUTE}
      />,
    )

  it('should show excerpt around query if match in title and content', async () => {
    const query = 'Category'
    const excerptBeforeQuery = 'Page of'
    const excerptAfterQuery = '0 This is a sample page'

    const { queryAllByText, getByText } = await renderSearchListItem(query)

    assertHighlighting(getByText(excerptBeforeQuery, { exact: false }), false)
    assertHighlighting(queryAllByText(query)[0]!, true)
    assertHighlighting(queryAllByText(query)[1]!, true)
    assertHighlighting(getByText(excerptAfterQuery, { exact: false }), false)
  })

  it('should show beginning of excerpt if match only in title', async () => {
    const { getByText } = await renderSearchListItem(category.title)

    assertHighlighting(getByText(category.title), true)
    assertHighlighting(getByText(contentWithoutHtml), false)
  })

  it('should show excerpt around query if only match in content', async () => {
    const excerptBeforeQuery = 'This is a'
    const query = 'sample'
    const excerptAfterQuery = 'page'

    const { getByText } = await renderSearchListItem(query)

    assertHighlighting(getByText(excerptBeforeQuery, { exact: false }), false)
    assertHighlighting(getByText(query), true)
    assertHighlighting(getByText(excerptAfterQuery, { exact: false }), false)
  })

  it('should show title if the query is empty', async () => {
    const query = ''

    const { getByText } = await renderSearchListItem(query)

    expect(getByText(category.title)).toBeTruthy()
    expect(getByText(category.title)).toHaveStyle({ fontWeight: 'bold' })
  })

  it('should show the type of the result', async () => {
    const { getByText } = await renderSearchListItem('sample')

    expect(getByText('search:types.categories')).toBeTruthy()
  })

  it('should navigate when opening the result', async () => {
    const { getByRole } = await renderSearchListItem('sample')

    fireEvent.press(getByRole('link'))

    expect(navigateTo).toHaveBeenCalledTimes(1)
  })
})
