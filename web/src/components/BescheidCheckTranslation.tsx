import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import ImageIcon from '@mui/icons-material/Image'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import { alpha, styled } from '@mui/material/styles'
import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { getLanguageNames, hasExtension } from 'shared'
import { BescheidCheckFilePagesType, BescheidCheckPageType } from 'shared/api'

import OutlinedAccordion from './base/OutlinedAccordion'

const PANEL_ID = 'bescheid-check-translation-panel'
const HEADER_OPACITY = 0.07
const TRANSLATION_OPACITY = 0.13

const getTabId = (index: number): string => `bescheid-check-translation-tab-${index}`

const StyledChip = styled(Chip)(() => ({
  backgroundColor: 'transparent',
}))

const StyledTable = styled(Table)(({ theme }) => ({
  [theme.breakpoints.down('sm')]: {
    '&, & thead, & tbody, & tr, & th, & td': {
      display: 'block',
    },
  },
}))

const HeaderCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: alpha(theme.palette.tertiary.main, HEADER_OPACITY),
}))

const TranslationCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: alpha(theme.palette.primary.main, TRANSLATION_OPACITY),
}))

type TabType = {
  label: string
  icon?: ReactElement
  pages: BescheidCheckPageType[]
}

type LanguageLabelProps = {
  languageCode: string
  label: string
}

const LanguageLabel = ({ languageCode, label }: LanguageLabelProps): ReactElement => (
  <Stack direction='row' sx={{ alignItems: 'center', gap: 1 }}>
    <Chip
      label={languageCode.toUpperCase()}
      variant='outlined'
      size='small'
      sx={{ borderRadius: 2, height: 34, minWidth: 34, typography: 'body3' }}
      aria-hidden
    />
    <Typography variant='subtitle2'>{label}</Typography>
  </Stack>
)

type BescheidCheckTranslationProps = {
  pages: BescheidCheckPageType[]
  pagesByFile: BescheidCheckFilePagesType[] | null
  sourceLanguage: string
  targetLanguage: string
}

const BescheidCheckTranslation = ({
  pages,
  pagesByFile,
  sourceLanguage,
  targetLanguage,
}: BescheidCheckTranslationProps): ReactElement | null => {
  const [selectedTabIndex, setSelectedTabIndex] = useState(0)
  const { t, i18n } = useTranslation()
  const tabs: TabType[] =
    pagesByFile?.map(({ fileName, pages: filePages }) => {
      const FileIcon = hasExtension(fileName, ['.pdf']) ? PictureAsPdfIcon : ImageIcon
      return { label: fileName, icon: <FileIcon color='primary' />, pages: filePages }
    }) ??
    pages.map(page => ({
      label: t($ => $.bescheidCheck.translation.page, { number: page.pageNumber }),
      pages: [page],
    }))
  const selectedTab = tabs[selectedTabIndex]

  if (!selectedTab) {
    return null
  }

  const languageNames = getLanguageNames(i18n.language)
  const getLanguageName = (languageCode: string) => languageNames?.of(languageCode) ?? languageCode
  const hasTabs = tabs.length > 1

  return (
    <OutlinedAccordion
      id='bescheid-check-translation'
      title={t($ => $.bescheidCheck.translation.title)}
      description={t($ => $.bescheidCheck.translation.description)}
      chip={
        <StyledChip
          icon={<AutoAwesomeIcon />}
          label={t($ => $.bescheidCheck.translation.aiTranslated)}
          variant='outlined'
          size='small'
        />
      }
      defaultExpanded>
      <Stack sx={{ gap: 2 }}>
        {hasTabs && (
          <Tabs
            value={selectedTabIndex}
            onChange={(_, index: number) => setSelectedTabIndex(index)}
            variant='scrollable'
            scrollButtons
            allowScrollButtonsMobile
            aria-label={t($ => $.bescheidCheck.translation.title)}>
            {tabs.map(({ label, icon, pages: tabPages }, index) => (
              <Tab
                key={tabPages[0]?.pageNumber}
                id={getTabId(index)}
                aria-controls={PANEL_ID}
                label={label}
                icon={icon}
                iconPosition='start'
                sx={{ minHeight: 48, gap: 1 }}
              />
            ))}
          </Tabs>
        )}
        <TableContainer
          component={Paper}
          variant='outlined'
          id={PANEL_ID}
          role={hasTabs ? 'tabpanel' : undefined}
          aria-labelledby={hasTabs ? getTabId(selectedTabIndex) : undefined}
          sx={{ borderRadius: '16px' }}>
          <StyledTable>
            <TableHead>
              <TableRow>
                <HeaderCell>
                  <LanguageLabel
                    languageCode={sourceLanguage}
                    label={t($ => $.bescheidCheck.translation.original, { language: getLanguageName(sourceLanguage) })}
                  />
                </HeaderCell>
                <HeaderCell>
                  <LanguageLabel
                    languageCode={targetLanguage}
                    label={t($ => $.bescheidCheck.translation.translation, {
                      language: getLanguageName(targetLanguage),
                    })}
                  />
                </HeaderCell>
              </TableRow>
            </TableHead>
            {selectedTab.pages.map(({ pageNumber, paragraphs }, index) => (
              <TableBody key={pageNumber}>
                {selectedTab.pages.length > 1 && (
                  <TableRow>
                    <HeaderCell component='th' scope='rowgroup' variant='head' colSpan={2}>
                      {t($ => $.bescheidCheck.translation.page, { number: index + 1 })}
                    </HeaderCell>
                  </TableRow>
                )}
                {paragraphs.map(({ id, original, translation }) => (
                  <TableRow key={id} hover>
                    <TableCell lang={sourceLanguage} dir='auto'>
                      {original}
                    </TableCell>
                    <TranslationCell lang={targetLanguage} dir='auto'>
                      {translation}
                    </TranslationCell>
                  </TableRow>
                ))}
              </TableBody>
            ))}
          </StyledTable>
        </TableContainer>
      </Stack>
    </OutlinedAccordion>
  )
}

export default BescheidCheckTranslation
