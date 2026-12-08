import React from 'react'

import { createCategory } from 'shared/testing'

import { renderWithRouterAndTheme } from '../../testing/render'
import CategoryListItem from '../CategoryListItem'

const category = createCategory({
  title: 'Duis aute',
  content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut',
})
const childCategory = createCategory({
  id: 2,
  title: 'Child',
  parentPath: category.path,
  thumbnail: 'https://cms.integreat-ap…03/Vertrag-150x150.png',
})

describe('CategoryListItem', () => {
  it('should render a list item with a subcategory', () => {
    const { getByText } = renderWithRouterAndTheme(
      <CategoryListItem category={category} subCategories={[childCategory]} />,
    )

    expect(getByText(category.title)).toBeTruthy()
    expect(getByText(category.title).closest('a')).toHaveProperty('href', `http://localhost${category.path}`)

    expect(getByText(childCategory.title)).toBeTruthy()
    expect(getByText(childCategory.title).closest('a')).toHaveProperty('href', `http://localhost${childCategory.path}`)
  })
})
