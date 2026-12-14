import { fireEvent, RenderResult } from '@testing-library/react'
import React, { ReactElement } from 'react'

import { getChatName } from 'shared'
import { CategoryModel, RegionModel } from 'shared/api'
import { createRegion, createRootCategory } from 'shared/testing'

import { mockDimensions } from '../../hooks/__mocks__/useDimensions'
import useDimensions from '../../hooks/useDimensions'
import { CHAT_PRIVACY_POLICIES_STORAGE_KEY, TOUR_VISIBLE_STORAGE_KEY } from '../../hooks/useLocalStorage'
import { mockUseQueryFromEndpointWithData } from '../../testing/mockUseQueryFromEndpoint'
import { renderAllRoutes } from '../../testing/render'
import RegionContentLayout from '../RegionContentLayout'

jest.mock('../../hooks/useDimensions')
jest.mock('../../hooks/useQueryFromEndpoint')
jest.mock('../Footer', () => () => <div>Footer</div>)
jest.mock('../RegionContentHeader', () => ({ showFeedback }: { showFeedback: boolean }) => (
  <div>
    <div>RegionContentHeader</div>
    {showFeedback && <div>FeedbackMenuItem</div>}
  </div>
))
jest.mock('../FeedbackContainer', () => ({ slug, regionCode }: { slug: string | null; regionCode: string | null }) => (
  <div>{`FeedbackContainer ${regionCode ?? 'without region'} ${slug ?? 'without slug'}`}</div>
))

describe('RegionContentLayout', () => {
  beforeEach(jest.clearAllMocks)
  const { mocked } = jest
  const language = 'de'
  const featureFlags = { placesEnabled: true, eventsEnabled: true, localNewsEnabled: true, externalNewsEnabled: true }
  const regionModel = createRegion(featureFlags)
  const chatEnabledRegionModel = createRegion({ ...featureFlags, chatEnabled: true })

  const languageChangePaths = [
    { code: 'de', name: 'Deutsch', path: '/augsburg/de' },
    { code: 'en', name: 'English', path: '/augsburg/en' },
  ]
  const rootCategory = createRootCategory()

  const MockNode = () => <div />
  const renderRegionContentLayout = (
    isLoading: boolean,
    toolbar?: ReactElement,
    {
      region = regionModel,
      path = '/augsburg/de',
      category,
      slug = null,
    }: { region?: RegionModel; path?: string; category?: CategoryModel; slug?: string | null } = {},
  ): RenderResult =>
    renderAllRoutes(path, {
      RegionContentElement: (
        <RegionContentLayout
          toolbar={toolbar}
          category={category}
          region={region}
          languageCode={language}
          languageChangePaths={languageChangePaths}
          pageTitle='Test Page'
          slug={slug}
          isLoading={isLoading}>
          <MockNode />
        </RegionContentLayout>
      ),
    })

  it('should render a toolbar on desktop', () => {
    mocked(useDimensions).mockImplementation(() => ({ ...mockDimensions, mobile: false, desktop: true }))
    const { getByText } = renderRegionContentLayout(false, <div>Toolbar</div>)
    expect(getByText('Toolbar')).toBeTruthy()
  })

  it('should hide the toolbar on mobile', () => {
    mocked(useDimensions).mockImplementation(() => ({ ...mockDimensions, mobile: true }))
    const { queryByText } = renderRegionContentLayout(false, <div>Toolbar</div>)
    expect(queryByText('Toolbar')).toBeFalsy()
  })

  it('should show header and footer if not loading and on a big screen', () => {
    mocked(useDimensions).mockImplementation(() => ({ ...mockDimensions, mobile: false, desktop: true }))
    const { getByText } = renderRegionContentLayout(false)
    expect(getByText('RegionContentHeader')).toBeTruthy()
    expect(getByText('Footer')).toBeTruthy()
  })

  it('should not show footer if not loading and on a small screen', () => {
    mocked(useDimensions).mockImplementation(() => ({ ...mockDimensions, mobile: true }))
    const { getByText } = renderRegionContentLayout(false)
    expect(getByText('RegionContentHeader')).toBeTruthy()
    expect(() => getByText('Footer')).toThrow()
  })

  it('should not show footer if loading', () => {
    mocked(useDimensions).mockImplementation(() => ({ ...mockDimensions, mobile: true }))
    const { getByText } = renderRegionContentLayout(true)
    expect(getByText('RegionContentHeader')).toBeTruthy()
    expect(() => getByText('Footer')).toThrow()
  })

  it('should show FeedbackContainer with the slug of the page', () => {
    const { getByText } = renderRegionContentLayout(false, undefined, { slug: 'willkommen' })
    expect(getByText(`FeedbackContainer ${regionModel.code} willkommen`)).toBeTruthy()
  })

  it('should show FeedbackContainer with the code of the region', () => {
    const region = createRegion({ ...featureFlags, code: 'muenchen' })
    const { getByText } = renderRegionContentLayout(false, undefined, { region })
    expect(getByText('FeedbackContainer muenchen without slug')).toBeTruthy()
  })

  it.each([
    { desktop: false, hasToolbar: true, menuItemVisible: true },
    { desktop: false, hasToolbar: false, menuItemVisible: true },
    { desktop: true, hasToolbar: false, menuItemVisible: true },
    { desktop: true, hasToolbar: true, menuItemVisible: false },
  ])(
    'should show the feedback menu item: $menuItemVisible (desktop: $desktop, toolbar: $hasToolbar)',
    ({ desktop, hasToolbar, menuItemVisible }) => {
      mocked(useDimensions).mockImplementation(() => ({ ...mockDimensions, desktop, mobile: !desktop }))
      const { queryByText } = renderRegionContentLayout(false, hasToolbar ? <div>Toolbar</div> : undefined)
      expect(queryByText('FeedbackMenuItem') !== null).toBe(menuItemVisible)
    },
  )

  describe('skip to content', () => {
    const skipToContent = 'common:a11y.skipToContent'

    afterEach(() => {
      localStorage.clear()
    })

    it('should show the skip to content button', () => {
      const { getByText } = renderRegionContentLayout(false)
      expect(getByText(skipToContent)).toBeTruthy()
    })

    it('should keep the skip to content button when chat is disabled', () => {
      const { getByText } = renderRegionContentLayout(false, undefined, { path: '/augsburg/de?chat=true' })
      expect(getByText(skipToContent)).toBeTruthy()
    })

    it('should not show the skip to content button while the chat is open', () => {
      mockUseQueryFromEndpointWithData({ messages: [], botTyping: false })
      localStorage.setItem(CHAT_PRIVACY_POLICIES_STORAGE_KEY, JSON.stringify({ [chatEnabledRegionModel.code]: true }))

      const { getByText, queryByText } = renderRegionContentLayout(false, undefined, {
        region: chatEnabledRegionModel,
        path: '/augsburg/de?chat=true',
      })

      expect(getByText('chat:description')).toBeTruthy()
      expect(queryByText(skipToContent)).toBeNull()
    })
  })

  describe('fab and chat dialog', () => {
    beforeEach(() => {
      mockUseQueryFromEndpointWithData({ messages: [], botTyping: false })
      localStorage.setItem(CHAT_PRIVACY_POLICIES_STORAGE_KEY, JSON.stringify({ [chatEnabledRegionModel.code]: true }))
    })

    afterEach(() => {
      localStorage.clear()
    })

    it('should open the chat dialog when the fab is clicked', () => {
      const { getByText, queryByText, getByLabelText } = renderRegionContentLayout(false, undefined, {
        region: chatEnabledRegionModel,
      })
      const chatButton = getByLabelText(getChatName('IntegreatTestCms'))

      fireEvent.click(chatButton)

      expect(getByText('chat:description')).toBeTruthy()
      expect(getByLabelText(getChatName('IntegreatTestCms'))).toBeTruthy()

      fireEvent.click(getByLabelText('common:actions.minimize'))

      expect(queryByText('chat:description')).toBeFalsy()
      expect(getByLabelText(getChatName('IntegreatTestCms'))).toBeTruthy()
    })

    it('should show only incoming messages in the unread badge', () => {
      mockUseQueryFromEndpointWithData({
        messages: [
          { userIsAuthor: true, content: 'my message' },
          { userIsAuthor: false, content: 'bot answer' },
          { userIsAuthor: false, content: 'another bot answer' },
        ],
        botTyping: false,
      })

      const { getByText } = renderRegionContentLayout(false, undefined, { region: chatEnabledRegionModel })

      expect(getByText('2')).toBeTruthy()
    })
  })

  describe('tour', () => {
    const welcomeTitle = 'intro:welcome.title IntegreatTestCms'

    afterEach(() => {
      localStorage.clear()
    })

    it('should offer the tour on the region root page', () => {
      const { getByText } = renderRegionContentLayout(false, undefined, { category: rootCategory })

      expect(getByText(welcomeTitle)).toBeTruthy()
    })

    it('should keep offering the tour when chat is disabled', () => {
      const { getByText } = renderRegionContentLayout(false, undefined, {
        category: rootCategory,
        path: '/augsburg/de?chat=true',
      })

      expect(getByText(welcomeTitle)).toBeTruthy()
    })

    it('should skip the tour when chat is opened via a direct link', () => {
      mockUseQueryFromEndpointWithData({ messages: [], botTyping: false })
      localStorage.setItem(CHAT_PRIVACY_POLICIES_STORAGE_KEY, JSON.stringify({ [chatEnabledRegionModel.code]: true }))

      const { getByText, queryByText } = renderRegionContentLayout(false, undefined, {
        category: rootCategory,
        region: chatEnabledRegionModel,
        path: '/augsburg/de?chat=true',
      })

      expect(queryByText(welcomeTitle)).toBeNull()
      expect(getByText('chat:description')).toBeTruthy()
      expect(localStorage.getItem(TOUR_VISIBLE_STORAGE_KEY)).toBeNull()
    })
  })
})
