import { TFunction } from 'i18next'

import { RegionModel } from 'shared/api'
import { createRegion } from 'shared/testing'

import buildConfig from '../../constants/buildConfig'
import {
  BOTTOM_NAVIGATION_ELEMENT_ID,
  CHAT_FAB_ELEMENT_ID,
  HEADER_ACTIONS_ELEMENT_ID,
  HEADER_MENU_ELEMENT_ID,
  HEADER_TITLE_ELEMENT_ID,
  TILES_ELEMENT_ID,
} from '../../constants/layout'
import tourStepsMobile from '../tourStepsMobile'

describe('tourStepsMobile', () => {
  const config = buildConfig()
  const t = ((key: string) => key) as TFunction

  const createTourRegion = ({ navigation = true, chat = true } = {}) =>
    createRegion({
      eventsEnabled: navigation,
      placesEnabled: navigation,
      localNewsEnabled: navigation,
      externalNewsEnabled: navigation,
      chatEnabled: chat,
    })

  const selectors = (region: RegionModel, rtl = false) =>
    tourStepsMobile({ t, rtl, region, languageCode: 'de' }).map(step => step.selector)

  it('should show all steps in the order of the tour', () => {
    expect(selectors(createTourRegion())).toEqual([
      `#${HEADER_TITLE_ELEMENT_ID}`,
      `#${HEADER_ACTIONS_ELEMENT_ID}`,
      `#${HEADER_MENU_ELEMENT_ID}`,
      `#${TILES_ELEMENT_ID} > :first-child`,
      `#${BOTTOM_NAVIGATION_ELEMENT_ID}`,
      `#${CHAT_FAB_ELEMENT_ID}`,
    ])
  })

  it('should not include the navigation step if the region has no navigation tabs', () => {
    expect(selectors(createTourRegion({ navigation: false }))).not.toContain(`#${BOTTOM_NAVIGATION_ELEMENT_ID}`)
  })

  it('should not include the chat step if the region has no chat', () => {
    expect(selectors(createTourRegion({ chat: false }))).not.toContain(`#${CHAT_FAB_ELEMENT_ID}`)
  })

  it('should not include the region change step if a fixed region is configured', () => {
    config.featureFlags.fixedRegion = 'augsburg'
    expect(selectors(createTourRegion())).toHaveLength(5)
    config.featureFlags.fixedRegion = null
  })

  it('should mirror the arrow alignment for right to left languages', () => {
    const [regionChange] = tourStepsMobile({ t, rtl: true, region: createTourRegion(), languageCode: 'de' })

    expect(regionChange?.arrowAlignment).toBe('right')
  })
})
