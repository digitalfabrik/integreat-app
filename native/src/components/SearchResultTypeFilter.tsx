import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { ScrollView, StyleSheet } from 'react-native'
import { Chip } from 'react-native-paper'
import { useTheme } from 'styled-components/native'

import { ALL_SEARCH_RESULT_TYPES, SearchResultType, SearchResultTypeOption } from 'shared'

const styles = StyleSheet.create({
  container: {
    flexGrow: 0,
  },
  content: {
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  chip: {
    borderRadius: 32,
  },
})

type SearchResultTypeFilterProps = {
  types: SearchResultType[]
  value: SearchResultType | undefined
  onChange: (value: SearchResultType | undefined) => void
}

const SearchResultTypeFilter = ({ types, value, onChange }: SearchResultTypeFilterProps): ReactElement | null => {
  const { t } = useTranslation()
  const theme = useTheme()

  if (types.length < 2) {
    return null
  }

  const options: SearchResultTypeOption[] = [ALL_SEARCH_RESULT_TYPES, ...types]
  const selectedOption = value ?? ALL_SEARCH_RESULT_TYPES

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps='handled'
      style={styles.container}
      contentContainerStyle={styles.content}>
      {options.map(option => {
        const selected = option === selectedOption
        return (
          <Chip
            key={option}
            mode='outlined'
            selected={selected}
            showSelectedCheck={false}
            selectedColor={selected ? theme.colors.onPrimary : undefined}
            textStyle={{ ...theme.fonts.button, lineHeight: 32 }}
            style={[
              styles.chip,
              selected && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
            ]}
            onPress={() => onChange(option === ALL_SEARCH_RESULT_TYPES ? undefined : option)}>
            {t($ => $.search.types[option])}
          </Chip>
        )
      })}
    </ScrollView>
  )
}

export default SearchResultTypeFilter
