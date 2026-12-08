import { fireEvent } from '@testing-library/react-native'
import React from 'react'

import { CATEGORIES_ROUTE, LANGUAGES_ROUTE, LanguagesRouteType } from 'shared'
import { createLanguage } from 'shared/testing'

import TestingAppContext from '../../testing/TestingAppContext'
import createNavigationScreenPropMock from '../../testing/createNavigationPropMock'
import render from '../../testing/render'
import LanguageSelection from '../LanguageSelection'

describe('LanguageSelection', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const languages = [
    createLanguage({ code: 'en', name: 'English' }),
    createLanguage({ code: 'de', name: 'Deutsch' }),
    createLanguage({ code: 'ar', name: 'العربية' }),
  ]
  const selectedLanguage = languages[0]!
  const unavailableLanguage = languages[1]!
  const availableLanguage = languages[2]!
  const availableLanguages = [selectedLanguage.code, availableLanguage.code]

  const changeLanguageCode = jest.fn()
  const languageCode = selectedLanguage.code

  const route = {
    key: 'route-id-0',
    params: {
      languages,
      availableLanguages,
      routeName: CATEGORIES_ROUTE,
    },
    name: LANGUAGES_ROUTE,
  }
  const navigation = createNavigationScreenPropMock<LanguagesRouteType>()

  const renderLanguageSelection = () =>
    render(
      <TestingAppContext languageCode={languageCode} changeLanguageCode={changeLanguageCode}>
        <LanguageSelection route={route} navigation={navigation} />
      </TestingAppContext>,
    )

  it('should change language if language is available and not selected', async () => {
    const { getByText } = await renderLanguageSelection()

    await fireEvent.press(getByText(availableLanguage.name))

    expect(navigation.goBack).toHaveBeenCalledTimes(1)
    expect(changeLanguageCode).toHaveBeenCalledTimes(1)
    expect(changeLanguageCode).toHaveBeenCalledWith(availableLanguage.code)
  })

  it('should only navigate back if language is currently selected', async () => {
    const { getByText } = await renderLanguageSelection()

    await fireEvent.press(getByText(selectedLanguage.name))

    expect(navigation.goBack).toHaveBeenCalledTimes(1)
    expect(changeLanguageCode).not.toHaveBeenCalled()
  })

  it('should open unavailable dialog if language is neither available nor selected', async () => {
    const { getByText, queryByText } = await renderLanguageSelection()

    expect(queryByText('languages:error.noTranslation')).toBeNull()

    await fireEvent.press(getByText(unavailableLanguage.name))

    expect(navigation.goBack).not.toHaveBeenCalled()
    expect(changeLanguageCode).not.toHaveBeenCalled()
    expect(getByText('languages:error.noTranslation')).toBeTruthy()
  })

  it('should handle taps on languages while the keyboard is open', async () => {
    const { container } = await renderLanguageSelection()
    const scrollViews = container.queryAll(instance => instance.type === 'RCTScrollView')

    expect(scrollViews).toHaveLength(1)
    expect(scrollViews[0]!.props.keyboardShouldPersistTaps).toBe('handled')
  })

  it('should not focus the search input automatically', async () => {
    const { getByRole } = await renderLanguageSelection()

    expect(getByRole('searchbox').props.autoFocus).toBe(false)
  })
})
