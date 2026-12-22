import Chip from '@mui/material/Chip'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import { useTheme } from '@mui/material/styles'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'

import { getExcerpt, SearchResultType } from 'shared'

import { EXCERPT_MAX_CHARS } from '../constants'
import Highlighter from './Highlighter'
import Link from './base/Link'

type SearchListItemProps = {
  title: string
  contentWithoutHtml: string
  query: string
  path: string
  type: SearchResultType
}

const SearchListItem = ({ title, contentWithoutHtml, query, path, type }: SearchListItemProps): ReactElement => {
  const { t } = useTranslation()
  const { contentDirection } = useTheme()
  const excerpt = getExcerpt(contentWithoutHtml, { query, maxChars: EXCERPT_MAX_CHARS })

  return (
    <ListItem disablePadding>
      <ListItemButton component={Link} to={path}>
        <ListItemText
          primary={
            <Stack component='span' dir={contentDirection} sx={{ alignItems: 'flex-start', gap: 1 }}>
              <Chip
                label={t($ => $.search.types[type])}
                size='small'
                sx={{ backgroundColor: 'background.accent', color: 'primary.main', fontWeight: 600 }}
              />
              <Highlighter search={query} text={title} />
            </Stack>
          }
          secondary={excerpt.length > 0 && <Highlighter search={query} text={excerpt} />}
        />
      </ListItemButton>
    </ListItem>
  )
}

export default SearchListItem
