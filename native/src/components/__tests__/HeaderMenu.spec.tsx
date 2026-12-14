import { fireEvent } from '@testing-library/react-native'
import React from 'react'
import { Button } from 'react-native'

import { CATEGORIES_ROUTE, CHAT_ROUTE, FEEDBACK_ROUTE, SETTINGS_ROUTE } from 'shared'

import TestingAppContext from '../../testing/TestingAppContext'
import createNavigationMock from '../../testing/createNavigationPropMock'
import render from '../../testing/render'
import useOpenExternalUrl from '../../utils/openExternalUrl'
import HeaderMenu from '../HeaderMenu'

jest.mock('../../hooks/useSnackbar')
jest.mock('../../utils/openExternalUrl')

describe('HeaderMenu', () => {
  const navigation = createNavigationMock()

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
          routeName={CATEGORIES_ROUTE}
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
          routeName={CATEGORIES_ROUTE}
          visible
          setVisible={jest.fn()}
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
          routeName={CATEGORIES_ROUTE}
          visible
          setVisible={jest.fn()}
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
          routeName={CATEGORIES_ROUTE}
          feedbackSlug='willkommen'
          visible
          setVisible={jest.fn()}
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
    const { queryByText, getByText } = await render(
      <TestingAppContext>
        <HeaderMenu navigation={navigation} routeName={FEEDBACK_ROUTE} visible setVisible={jest.fn()} />
      </TestingAppContext>,
    )

    expect(queryByText('feedback:title')).toBeNull()
    expect(getByText('settings:title')).toBeTruthy()
  })

  it('should not show settings on the settings route', async () => {
    const { queryByText, getByText } = await render(
      <TestingAppContext>
        <HeaderMenu navigation={navigation} routeName={SETTINGS_ROUTE} visible setVisible={jest.fn()} />
      </TestingAppContext>,
    )

    expect(getByText('feedback:title')).toBeTruthy()
    expect(queryByText('settings:title')).toBeNull()
  })

  it('should not show feedback in the chat', async () => {
    const { queryByText, getByText } = await render(
      <TestingAppContext>
        <HeaderMenu navigation={navigation} routeName={CHAT_ROUTE} visible setVisible={jest.fn()} />
      </TestingAppContext>,
    )

    expect(queryByText('feedback:title')).toBeNull()
    expect(getByText('settings:title')).toBeTruthy()
  })
})
