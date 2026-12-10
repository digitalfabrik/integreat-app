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
import { styled } from '@mui/material/styles'
import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { getLanguageNames, hasExtension } from 'shared'
import { BescheidCheckFilePagesType, BescheidCheckPageType } from 'shared/api'

import OutlinedAccordion from './base/OutlinedAccordion'

const getTabId = (index: number): string => `bescheid-check-translation-tab-${index}`
const getPanelId = (index: number): string => `bescheid-check-translation-panel-${index}`

const StyledChip = styled(Chip)(() => ({
  backgroundColor: 'transparent',
}))

const StyledTable = styled(Table)(({ theme }) => ({
  '& td': {
    textAlign: 'start',
  },
  '& tbody tr:hover td': {
    backgroundImage: `linear-gradient(${theme.palette.action.hover}, ${theme.palette.action.hover})`,
  },
  [theme.breakpoints.down('sm')]: {
    '&, & thead, & tbody, & tr, & th, & td': {
      display: 'block',
    },
  },
  '@media print': {
    '& th, & td': {
      borderBottomColor: theme.palette.action.disabledBackground,
      backgroundColor: 'transparent',
    },
  },
}))

const TranslationCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: theme.palette.background.accent,
}))

type LanguageLabelProps = {
  languageCode: string
  label: string
}

const LanguageLabel = ({ languageCode, label }: LanguageLabelProps): ReactElement => (
  <Stack direction='row' sx={{ alignItems: 'center', gap: 1 }}>
    <StyledChip
      label={languageCode.toUpperCase()}
      variant='outlined'
      size='small'
      sx={{ borderRadius: 2, height: 32, minWidth: 32, typography: 'body3', borderColor: 'action.disabledBackground' }}
      aria-hidden
    />
    <Typography variant='subtitle2'>{label}</Typography>
  </Stack>
)

type TranslationRowsProps = {
  page: BescheidCheckPageType
  label: string | null
  sourceLanguage: string
  targetLanguage: string
  showTranslation: boolean
}

const TranslationRows = ({
  page,
  label,
  sourceLanguage,
  targetLanguage,
  showTranslation,
}: TranslationRowsProps): ReactElement => (
  <TableBody>
    {label && (
      <TableRow>
        <TableCell
          component='th'
          scope='rowgroup'
          colSpan={showTranslation ? 2 : 1}
          size='small'
          sx={{ typography: 'subtitle2', backgroundColor: 'action.disabledBackground' }}>
          {label}
        </TableCell>
      </TableRow>
    )}
    {page.paragraphs.map(({ id, original, translation }) => (
      <TableRow key={id}>
        <TableCell lang={sourceLanguage} dir='auto'>
          {original}
        </TableCell>
        {showTranslation && (
          <TranslationCell lang={targetLanguage} dir='auto'>
            {translation}
          </TranslationCell>
        )}
      </TableRow>
    ))}
  </TableBody>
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
  const tabs =
    pagesByFile?.map(({ fileName, pages: filePages }) => {
      const FileIcon = hasExtension(fileName, ['.pdf']) ? PictureAsPdfIcon : ImageIcon
      return { label: fileName, icon: <FileIcon color='primary' />, pages: filePages }
    }) ??
    pages.map(page => ({
      label: t($ => $.bescheidCheck.translation.page, { number: page.pageNumber }),
      icon: undefined,
      pages: [page],
    }))
  if (tabs.length === 0) {
    return null
  }

  const languageNames = getLanguageNames(i18n.language)
  const getLanguageName = (languageCode: string) => languageNames?.of(languageCode) ?? languageCode
  const hasTabs = tabs.length > 1
  const showTranslation = sourceLanguage !== targetLanguage

  const tableHead = (
    <TableHead>
      <TableRow>
        <TableCell sx={{ backgroundColor: 'background.paper' }}>
          <LanguageLabel
            languageCode={sourceLanguage}
            label={t($ => $.bescheidCheck.translation.original, { language: getLanguageName(sourceLanguage) })}
          />
        </TableCell>
        {showTranslation && (
          <TableCell sx={{ backgroundColor: 'background.accent' }}>
            <LanguageLabel
              languageCode={targetLanguage}
              label={t($ => $.bescheidCheck.translation.translation, { language: getLanguageName(targetLanguage) })}
            />
          </TableCell>
        )}
      </TableRow>
    </TableHead>
  )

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
            aria-label={t($ => $.bescheidCheck.translation.title)}
            sx={{ displayPrint: 'none' }}>
            {tabs.map(({ label, icon, pages: tabPages }, index) => (
              <Tab
                key={tabPages[0]?.pageNumber}
                id={getTabId(index)}
                aria-controls={getPanelId(index)}
                label={label}
                icon={icon}
                iconPosition='start'
                sx={{ minHeight: 48, gap: 1 }}
              />
            ))}
          </Tabs>
        )}
        {tabs.map((tab, tabIndex) => (
          <Stack
            key={tab.pages[0]?.pageNumber}
            sx={[{ gap: 1 }, tabIndex !== selectedTabIndex && { display: 'none', displayPrint: 'flex' }]}>
            {hasTabs && (
              <Typography variant='subtitle1' sx={{ display: 'none', displayPrint: 'block' }}>
                {tab.label}
              </Typography>
            )}
            <TableContainer
              component={Paper}
              variant='outlined'
              id={getPanelId(tabIndex)}
              role={hasTabs ? 'tabpanel' : undefined}
              aria-labelledby={hasTabs ? getTabId(tabIndex) : undefined}
              sx={{
                borderRadius: '16px',
                borderColor: 'action.disabledBackground',
                maxHeight: { sm: 440 },
                '@media print': { maxHeight: 'none' },
              }}>
              <StyledTable stickyHeader>
                {tableHead}
                {tab.pages.map((page, pageIndex) => (
                  <TranslationRows
                    key={page.pageNumber}
                    page={page}
                    label={
                      tab.pages.length > 1 ? t($ => $.bescheidCheck.translation.page, { number: pageIndex + 1 }) : null
                    }
                    sourceLanguage={sourceLanguage}
                    targetLanguage={targetLanguage}
                    showTranslation={showTranslation}
                  />
                ))}
              </StyledTable>
            </TableContainer>
          </Stack>
        ))}
      </Stack>
    </OutlinedAccordion>
  )
}

export default BescheidCheckTranslation
