import { fireEvent } from '@testing-library/react-native'
import { DateTime } from 'luxon'
import React from 'react'

import { MAX_DAYS_NEW, NEWS_ALL_SOURCES_FILTER, replaceLinks } from 'shared'
import { NewsModel } from 'shared/api'
import { createNews, createRegion } from 'shared/testing'

import useNavigate from '../../hooks/useNavigate'
import TestingAppContext from '../../testing/TestingAppContext'
import createNavigationPropMock from '../../testing/createNavigationPropMock'
import render from '../../testing/render'
import { defaultSettings } from '../../utils/AppSettings'
import News from '../News'

import mocked = jest.mocked

jest.mock('../../components/Page')
jest.mock('../../components/SimpleImage', () => ({
  __esModule: true,
  default: () => null,
}))
jest.mock('../../hooks/useNavigate')
const mockOpenExternalUrl = jest.fn()
jest.mock('../../utils/openExternalUrl', () => ({ __esModule: true, default: () => mockOpenExternalUrl }))

const defaultNews: [NewsModel, NewsModel] = [
  createNews({
    id: 'local-1',
    title: 'Tick bite - What to do?',
    content:
      'In summer there are often ticks in forest and meadows with high grass. These are very small animals. They feed on the blood of people or animals they sting, like mosquitoes. But they stay in the skin longer and can transmit dangerous diseases. If you have been in high grass, you should search your body very thoroughly for ticks. They like to sit in the knees, armpits or in the groin area. If you discover a tick in your skin, you should carefully pull it out with tweezers without crushing it. If the sting inflames, you must see a doctor. https://example.com',
    externalUrl: 'https://example.com',
    source: 'tunews',
  }),
  createNews({
    id: 'local-2',
    title: 'Test Local',
    content: 'Test local news content. https://example.com',
  }),
]

describe('News', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const navigation = createNavigationPropMock()
  const navigateTo = jest.fn()
  mocked(useNavigate).mockImplementation(() => ({ navigateTo, navigation }))
  const setNewsSource = jest.fn()
  const updateSettings = jest.fn()

  const renderNews = ({
    id = null,
    news = defaultNews,
    externalNewsEnabled = true,
    localNewsEnabled = true,
    visitedNewsIds = {},
  }: {
    id?: string | null
    news?: NewsModel[]
    externalNewsEnabled?: boolean
    localNewsEnabled?: boolean
    visitedNewsIds?: Record<string, Record<string, string>>
  }) =>
    render(
      <TestingAppContext settings={{ visitedNewsIds }} updateSettings={updateSettings}>
        <News
          news={news}
          id={id}
          languageCode='de'
          region={createRegion({ localNewsEnabled, externalNewsEnabled })}
          refresh={jest.fn}
          sourceFilter={NEWS_ALL_SOURCES_FILTER}
          setSourceFilter={setNewsSource}
        />
      </TestingAppContext>,
    )

  it('should show not found error if news with id not found', async () => {
    const { getByText } = await renderNews({ id: 'local-32498732984824' })
    expect(getByText('error:pageNotFound')).toBeTruthy()
  })

  it('should show news detail', async () => {
    const { queryByText } = await renderNews({ id: defaultNews[0].id })
    expect(queryByText(defaultNews[0].title)).toBeTruthy()
    expect(queryByText(defaultNews[0].content)).toBeTruthy()

    expect(queryByText(defaultNews[1].title)).toBeFalsy()
  })

  it('should show news list', async () => {
    const { getByText } = await renderNews({})
    expect(getByText(defaultNews[0].title)).toBeTruthy()
    expect(getByText(defaultNews[0].content)).toBeTruthy()

    expect(getByText(defaultNews[1].title)).toBeTruthy()
    expect(getByText(defaultNews[1].content)).toBeTruthy()

    await fireEvent.press(getByText(defaultNews[1].title))
    expect(navigateTo).toHaveBeenCalledWith({
      id: 'local-2',
      languageCode: 'de',
      regionCode: 'augsburg',
      route: 'news',
    })
  })

  it('should show currently no news', async () => {
    const { queryByText } = await renderNews({ news: [] })
    expect(queryByText('news:error.nothingFound')).toBeTruthy()

    expect(queryByText(defaultNews[0].title)).toBeFalsy()
    expect(queryByText(defaultNews[1].title)).toBeFalsy()
  })

  it('should not add links in list', async () => {
    const { getByText } = await renderNews({ news: defaultNews })
    expect(getByText(defaultNews[0].title)).toBeTruthy()
    expect(getByText(defaultNews[0].content)).toBeTruthy()
  })

  it('should not add links for tünews', async () => {
    const { getByText, queryByText } = await renderNews({ news: defaultNews, id: defaultNews[0].id })
    expect(getByText(defaultNews[0].title)).toBeTruthy()
    expect(getByText(defaultNews[0].content)).toBeTruthy()
    expect(queryByText(replaceLinks(defaultNews[0].content))).toBeFalsy()
  })

  it('should add links in local news detail', async () => {
    const { getByText, queryByText } = await renderNews({ news: defaultNews, id: defaultNews[1].id })
    expect(getByText(defaultNews[1].title)).toBeTruthy()
    expect(queryByText(defaultNews[1].content)).toBeFalsy()
    expect(queryByText(replaceLinks(defaultNews[1].content))).toBeTruthy()
  })

  it('should call setNewsSource when a filter option is pressed', async () => {
    const { getByText } = await renderNews({})

    await fireEvent.press(getByText('news:sources.nationalShort'))
    expect(setNewsSource).toHaveBeenCalledWith('national')
  })

  it('should render an external source link for tü news detail', async () => {
    const { getByRole } = await renderNews({ id: defaultNews[0].id })
    const link = getByRole('link')
    await fireEvent.press(link)
    expect(mockOpenExternalUrl).toHaveBeenCalledWith(defaultNews[0].externalUrl)
  })

  it('should not render an external source link for local news detail', async () => {
    const { queryByRole } = await renderNews({ id: defaultNews[1].id })
    expect(queryByRole('link')).toBeNull()
  })

  it('should replace bare urls as link for local news detail', async () => {
    const { getByText } = await renderNews({ id: 'local-2' })
    expect(getByText(/<a href='https:\/\/example\.com'>/)).toBeTruthy()
  })

  describe('new chip', () => {
    const newNews = createNews({ id: 'local-3', publishedAt: DateTime.now().minus({ days: MAX_DAYS_NEW - 1 }) })

    it('should show chip for new news on first visit and mark it as visited', async () => {
      const { getByText } = await renderNews({ news: [newNews], id: newNews.id })

      expect(getByText('common:state.new')).toBeTruthy()
      expect(updateSettings).toHaveBeenCalledTimes(1)
      const settingsUpdater = updateSettings.mock.calls[0][0]
      expect(settingsUpdater(defaultSettings)).toEqual({
        visitedNewsIds: { augsburg: { [newNews.id]: DateTime.now().toISODate() } },
      })
    })

    it('should not show chip for new news which was already visited', async () => {
      const { queryByText } = await renderNews({
        news: [newNews],
        id: newNews.id,
        visitedNewsIds: { augsburg: { [newNews.id]: DateTime.now().toISODate() } },
      })

      expect(queryByText('common:state.new')).toBeFalsy()
    })
  })
})
