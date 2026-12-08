import CommentIcon from '@mui/icons-material/CommentOutlined'
import ContrastIcon from '@mui/icons-material/Contrast'
import { useTheme } from '@mui/material/styles'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'

import { FEEDBACK_QUERY_KEY, REGIONS_ROUTE, pathnameFromRouteInformation } from 'shared'
import { LanguageModel } from 'shared/api'

import useQueryParam from '../hooks/useQueryParam'
import { supportedLanguages } from '../utils'
import FeedbackContainer from './FeedbackContainer'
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
  const [, setFeedbackQueryParam] = useQueryParam(FEEDBACK_QUERY_KEY)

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
        <MenuItem
          key='feedback'
          text={t($ => $.feedback.title)}
          icon={<CommentIcon fontSize='small' />}
          onClick={() => setFeedbackQueryParam(true)}
          closeMenu={closeMenu}
        />,
        <MenuItem
          key='theme'
          text={t($ => $.settings.contrast.title)}
          icon={<ContrastIcon fontSize='small' />}
          onClick={toggleTheme}
        />,
      ]}
    </HeaderMenu>,
  ]

  return (
    <>
      <Header logoHref={regionsPath} actionItems={actionItems} language={languageCode} />
      <FeedbackContainer slug={null} />
    </>
  )
}

export default GeneralHeader
