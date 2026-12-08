import { fireEvent } from '@testing-library/react-native'
import React from 'react'
import { Button } from 'react-native'

import { CATEGORIES_ROUTE, FEEDBACK_ROUTE, SETTINGS_ROUTE } from 'shared'

import { BaseRouteProps } from '../../constants/NavigationTypes'
import TestingAppContext from '../../testing/TestingAppContext'
import createNavigationMock from '../../testing/createNavigationPropMock'
import render from '../../testing/render'
import useOpenExternalUrl from '../../utils/openExternalUrl'
import HeaderMenu from '../HeaderMenu'

jest.mock('../../hooks/useSnackbar')
jest.mock('../../utils/openExternalUrl')

describe('HeaderMenu', () => {
  const navigation = createNavigationMock()
  const route: BaseRouteProps = { key: 'route-0', name: CATEGORIES_ROUTE, params: {} }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders and calls feedback menu item callback', async () => {
    const onFeedback = jest.fn()
    const onContrast = jest.fn()
    const setVisible = jest.fn()

    const { getByText } = await render(
      <TestingAppContext>
        <HeaderMenu
          navigation={navigation}
          route={route}
          visible
          setVisible={setVisible}
          menuItems={[
            <Button key='feedback' title='feedback' onPress={onFeedback} />,
            <Button key='contrast' title='contrast' onPress={onContrast} />,
          ]}
        />
      </TestingAppContext>,
    )

    await fireEvent.press(getByText('contrast'))
    expect(onContrast).toHaveBeenCalledTimes(1)
    await fireEvent.press(getByText('feedback'))
    expect(onFeedback).toHaveBeenCalledTimes(1)
  })

  it('should open pdfs externally', async () => {
    const openExternalUrl = jest.fn()
    jest.mocked(useOpenExternalUrl).mockImplementation(() => openExternalUrl)
    const shareUrl = 'https://example.com/file.pdf'

    const { getByText } = await render(
      <TestingAppContext>
        <HeaderMenu
          navigation={navigation}
          route={route}
          visible
          setVisible={jest.fn()}
          menuItems={[]}
          shareUrl={shareUrl}
        />
      </TestingAppContext>,
    )

    await fireEvent.press(getByText('common:actions.openExternal'))
    expect(openExternalUrl).toHaveBeenCalledWith(shareUrl)
  })

  it('should not show open externally for other urls', async () => {
    const { queryByText } = await render(
      <TestingAppContext>
        <HeaderMenu
          navigation={navigation}
          route={route}
          visible
          setVisible={jest.fn()}
          menuItems={[]}
          shareUrl='https://example.com/image.png'
        />
      </TestingAppContext>,
    )

    expect(queryByText('common:actions.openExternal')).toBeNull()
  })

  it('should navigate to feedback', async () => {
    const { getByText } = await render(
      <TestingAppContext>
        <HeaderMenu
          navigation={navigation}
          route={route}
          feedbackSlug='willkommen'
          visible
          setVisible={jest.fn()}
          menuItems={[]}
        />
      </TestingAppContext>,
    )

    await fireEvent.press(getByText('feedback:title'))
    expect(navigation.navigate).toHaveBeenCalledWith(FEEDBACK_ROUTE, {
      routeName: CATEGORIES_ROUTE,
      language: 'de',
      regionCode: 'augsburg',
      slug: 'willkommen',
    })
  })

  it('should not show feedback on the feedback route', async () => {
    const feedbackRoute: BaseRouteProps = {
      key: 'route-0',
      name: FEEDBACK_ROUTE,
      params: { routeName: CATEGORIES_ROUTE, language: 'de', regionCode: 'augsburg' },
    }
    const { queryByText, getByText } = await render(
      <TestingAppContext>
        <HeaderMenu navigation={navigation} route={feedbackRoute} visible setVisible={jest.fn()} menuItems={[]} />
      </TestingAppContext>,
    )

    expect(queryByText('feedback:title')).toBeNull()
    expect(getByText('settings:title')).toBeTruthy()
  })

  it('should not show settings on the settings route', async () => {
    const settingsRoute: BaseRouteProps = { key: 'route-0', name: SETTINGS_ROUTE, params: undefined }
    const { queryByText, getByText } = await render(
      <TestingAppContext>
        <HeaderMenu navigation={navigation} route={settingsRoute} visible setVisible={jest.fn()} menuItems={[]} />
      </TestingAppContext>,
    )

    expect(getByText('feedback:title')).toBeTruthy()
    expect(queryByText('settings:title')).toBeNull()
  })
})
