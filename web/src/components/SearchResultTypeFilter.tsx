import ToggleButton, { toggleButtonClasses } from '@mui/material/ToggleButton'
import { toggleButtonGroupClasses } from '@mui/material/ToggleButtonGroup'
import { styled } from '@mui/material/styles'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'

import { ALL_SEARCH_RESULT_TYPES, SearchResultType, SearchResultTypeOption } from 'shared'

import SpacedToggleButtonGroup from './SpacedToggleButtonGroup'

const StyledToggleButtonGroup = styled(SpacedToggleButtonGroup)({
  display: 'flex',
  overflowX: 'auto',
  gap: 8,

  [`& .${toggleButtonGroupClasses.grouped}`]: {
    flexShrink: 0,
    borderRadius: 32,
  },
})

const StyledToggleButton = styled(ToggleButton)(({ theme }) => ({
  paddingInline: theme.spacing(2),
  lineHeight: '32px',
  color: theme.palette.text.primary,

  [`&.${toggleButtonClasses.selected}`]: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,

    '&:hover': {
      backgroundColor: theme.palette.primary.dark,
    },
  },
}))

type SearchResultTypeFilterProps = {
  types: SearchResultType[]
  value: SearchResultType | undefined
  onChange: (value: SearchResultType | undefined) => void
}

const SearchResultTypeFilter = ({ types, value, onChange }: SearchResultTypeFilterProps): ReactElement | null => {
  const { t } = useTranslation()

  if (types.length < 2) {
    return null
  }

  const options: SearchResultTypeOption[] = [ALL_SEARCH_RESULT_TYPES, ...types]

  const handleChange = (_: React.MouseEvent<HTMLElement>, newValue: SearchResultTypeOption | null) => {
    if (newValue !== null) {
      onChange(newValue === ALL_SEARCH_RESULT_TYPES ? undefined : newValue)
    }
  }

  return (
    <StyledToggleButtonGroup
      exclusive
      size='small'
      value={value ?? ALL_SEARCH_RESULT_TYPES}
      onChange={handleChange}
      aria-label={t($ => $.search.filterResults)}>
      {options.map(option => (
        <StyledToggleButton key={option} value={option}>
          {t($ => $.search.types[option])}
        </StyledToggleButton>
      ))}
    </StyledToggleButtonGroup>
  )
}

export default SearchResultTypeFilter
