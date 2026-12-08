import { createCategory, createRootCategory } from '../../../testing/index.ts'
import CategoriesMapModel from '../CategoriesMapModel.ts'

describe('CategoriesMapModel', () => {
  const farsiCategory = createCategory({
    path: '/augsburg/fa/erste-schritte/نقشه-شهر',
    parentPath: '/augsburg/fa/erste-schritte',
  })
  const rootCategory = createRootCategory()
  const welcomeCategory = createCategory({
    id: 1,
    path: '/augsburg/de/willkommen',
    parentPath: rootCategory.path,
    order: 1,
  })
  const firstStepsCategory = createCategory({
    id: 2,
    path: '/augsburg/de/erste-schritte',
    parentPath: rootCategory.path,
    order: 2,
  })
  const asylumCategory = createCategory({
    id: 3,
    path: '/augsburg/de/erste-schritte/asylantrag',
    parentPath: firstStepsCategory.path,
  })
  const categories = [rootCategory, welcomeCategory, firstStepsCategory, asylumCategory]
  const categoriesMapModel = new CategoriesMapModel(categories)
  const category1 = categoriesMapModel.findCategoryByPath('/augsburg/de/')
  const category2 = categoriesMapModel.findCategoryByPath('/augsburg/de/willkommen')
  const category3 = categoriesMapModel.findCategoryByPath('/augsburg/de/erste-schritte///')
  const category4 = categoriesMapModel.findCategoryByPath('/augsburg/de/erste-schritte/asylantrag')

  if (!category1 || !category2 || !category3 || !category4) {
    throw new Error('Category not found. Error setting up tests.')
  }

  it('should get the right categories and normalize url components', () => {
    expect(category1).toEqual(categories[0])
    expect(category2).toEqual(categories[1])
    expect(category3).toEqual(categories[2])
    expect(category4).toEqual(categories[3])
  })
  it('should normalize url components correctly for special characters', () => {
    const map = new CategoriesMapModel([farsiCategory])
    const foundFarsiCategory = map.findCategoryByPath(
      '/augsburg/fa/erste-schritte/%D9%86%D9%82%D8%B4%D9%87-%D8%B4%D9%87%D8%B1',
    )
    expect(foundFarsiCategory).toEqual(farsiCategory)
  })
  it('should have the right parent attributes', () => {
    expect(category2.parentPath).toBe(category1.path)
    expect(category3.parentPath).toBe(category1.path)
    expect(category4.parentPath).toBe(category3.path)
  })
  it('should return all (mediate) parents in right order', () => {
    expect(categoriesMapModel.getAncestors(category4)[0]).toEqual(category1)
    expect(categoriesMapModel.getAncestors(category4)[1]).toEqual(category3)
    expect(categoriesMapModel.getAncestors(category4)).toHaveLength(2)
  })
  it('should return all immediate children in the right order', () => {
    expect(categoriesMapModel.getChildren(category1)[0]).toEqual(category2)
    expect(categoriesMapModel.getChildren(category1)[1]).toEqual(category3)
  })
  it('should instruct CategoryModel to be leaf', () => {
    expect(categoriesMapModel.isLeaf(category4)).toBe(true)
    expect(categoriesMapModel.isLeaf(category3)).toBe(false)
  })
})
