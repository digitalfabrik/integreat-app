import React from 'react'

import { createCategory } from 'shared/testing'

import render from '../../testing/render'
import CategoryListItem from '../CategoryListItem'

jest.mock('styled-components')

describe('CategoryListItem', () => {
  const languageCode = 'de'
  const category = createCategory({ id: 1 })
  const subCategories = [2, 3].map(id => createCategory({ id, parentPath: category.path }))

  const onItemPress = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render category and subcategories', async () => {
    const { getByText } = await render(
      <CategoryListItem
        category={category}
        subCategories={subCategories}
        onItemPress={onItemPress}
        language={languageCode}
      />,
    )

    expect(getByText(category.title)).toBeTruthy()
    expect(getByText(subCategories[0]!.title)).toBeTruthy()
    expect(getByText(subCategories[1]!.title)).toBeTruthy()
  })
})
