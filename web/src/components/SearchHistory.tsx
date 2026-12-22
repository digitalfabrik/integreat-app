import AccessTimeIcon from '@mui/icons-material/AccessTime'
import Button from '@mui/material/Button'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'

import List from './base/List'

type SearchHistoryProps = {
  searchHistory: string[]
  onSelect: (query: string) => void
  onClear: () => void
}

const SearchHistory = ({ searchHistory, onSelect, onClear }: SearchHistoryProps): ReactElement | null => {
  const { t } = useTranslation()

  if (searchHistory.length === 0) {
    return null
  }

  const items = searchHistory.map(query => (
    <ListItem key={query} disablePadding>
      <ListItemButton onClick={() => onSelect(query)}>
        <ListItemIcon>
          <AccessTimeIcon />
        </ListItemIcon>
        <ListItemText primary={query} />
      </ListItemButton>
    </ListItem>
  ))

  return (
    <Stack>
      <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant='subtitle1' component='h2'>
          {t($ => $.search.recentSearches)}
        </Typography>
        <Button onClick={onClear} sx={{ textTransform: 'none' }}>
          {t($ => $.search.clearSearchHistory)}
        </Button>
      </Stack>
      <List items={items} showDividers={false} disablePadding />
    </Stack>
  )
}

export default SearchHistory
