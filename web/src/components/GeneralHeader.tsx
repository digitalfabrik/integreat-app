import ContrastIcon from '@mui/icons-material/Contrast'
import { useTheme } from '@mui/material/styles'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'

import { REGIONS_ROUTE, pathnameFromRouteInformation } from 'shared'
import { LanguageModel } from 'shared/api'

import { supportedLanguages } from '../utils'
import FeedbackMenuItem from './FeedbackMenuItem'
import Header from './Header'
import HeaderLanguageSelectorItem from './HeaderLanguageSelectorItem'
import HeaderMenu from './HeaderMenu'
import MenuItem from './MenuItem'

type GeneralHeaderProps = {
  languageCode: string
  regionLanguages?: LanguageModel[]
}

const GeneralHeader = ({ languageCode, regionLanguages }: GeneralHeaderProps): ReactElement => {
  const slug = useLocation().pathname.split('/')[1]
  const { toggleTheme } = useTheme()
  const { t } = useTranslation()

  const regionsPath = pathnameFromRouteInformation({ route: REGIONS_ROUTE, languageCode })
  const languageChangePaths = (regionLanguages ?? supportedLanguages).map(language => ({
    code: language.code,
    name: language.name,
    path: `/${slug}/${language.code}`,
  }))

  const actionItems = [
    languageChangePaths.length > 0 ? (
      <HeaderLanguageSelectorItem
        key='languageChange'
        languageChangePaths={languageChangePaths}
        languageCode={languageCode}
        forceText
      />
    ) : null,
    <HeaderMenu key='menu' pageTitle={null}>
      {closeMenu => [
        <FeedbackMenuItem key='feedback' closeMenu={closeMenu} />,
        <MenuItem
          key='theme'
          text={t($ => $.settings.contrast.title)}
          icon={<ContrastIcon fontSize='small' />}
          onClick={toggleTheme}
        />,
      ]}
    </HeaderMenu>,
  ]

  return <Header logoHref={regionsPath} actionItems={actionItems} language={languageCode} />
}

export default GeneralHeader
