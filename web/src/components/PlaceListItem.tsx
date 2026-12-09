import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import { styled } from '@mui/material/styles'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'

import { PlaceModel } from 'shared/api'

import Link from './base/Link'

const StyledListItemButton = styled(ListItemButton)(({ theme }) => ({
  alignItems: 'flex-start',
  gap: theme.spacing(2),
  padding: '12px 16px',
  minHeight: 80,
})) as typeof ListItemButton

const StyledListItemText = styled(ListItemText)({
  minWidth: 1,
  overflowWrap: 'break-word',
  hyphens: 'auto',
})

const StyledText = styled('p')({
  margin: 0,
})

type PlaceListItemProps = {
  place: PlaceModel
  onClick?: () => void
  distance: number | null
}

const PlaceListItem = ({ place, distance, onClick }: PlaceListItemProps): ReactElement => {
  const { t } = useTranslation()
  const [queryParams] = useSearchParams()
  const { title, category, slug } = place
  const slugWithQuery = `${slug}?${queryParams}`

  return (
    <ListItem disablePadding>
      <StyledListItemButton onClick={onClick} id={slug} to={slugWithQuery} component={Link} aria-label={title}>
        <StyledListItemText
          slotProps={{ primary: { component: 'h2' }, secondary: { component: 'div' } }}
          primary={title}
          secondary={
            <>
              {distance !== null && (
                <StyledText>{t($ => $.places.distance, { distance: distance.toFixed(1) })}</StyledText>
              )}
              <StyledText>{category.name}</StyledText>
            </>
          }
        />
      </StyledListItemButton>
    </ListItem>
  )
}

export default PlaceListItem
