import { fireEvent } from '@testing-library/react-native'
import React from 'react'

import { createLanguage } from 'shared/testing'

import TestingAppContext from '../../testing/TestingAppContext'
import render from '../../testing/render'
import LanguageNotAvailablePage from '../LanguageNotAvailablePage'

jest.mock('../../hooks/useLoadRegions', () => () => ({
  data: null,
  loading: false,
  error: null,
  refresh: () => null,
}))

describe('LanguageNotAvailablePage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const languages = [
    createLanguage({ code: 'en', name: 'English' }),
    createLanguage({ code: 'de', name: 'Deutsch' }),
    createLanguage({ code: 'ar', name: 'العربية' }),
  ]
  const changeLanguageCode = jest.fn()

  const renderLanguageNotAvailablePage = () =>
    render(
      <TestingAppContext changeLanguageCode={changeLanguageCode}>
        <LanguageNotAvailablePage availableLanguages={languages} />
      </TestingAppContext>,
    )

  it('should render', async () => {
    const { getByText } = await renderLanguageNotAvailablePage()

    expect(getByText('languages:error.notFound.title')).toBeTruthy()
    languages.forEach(language => {
      expect(getByText(language.name)).toBeTruthy()
    })
  })

  it('should call onPress if enabled', async () => {
    const { getByText } = await renderLanguageNotAvailablePage()

    await fireEvent.press(getByText(languages[2]!.name))

    expect(changeLanguageCode).toHaveBeenCalledTimes(1)
    expect(changeLanguageCode).toHaveBeenCalledWith(languages[2]!.code)
  })
})
