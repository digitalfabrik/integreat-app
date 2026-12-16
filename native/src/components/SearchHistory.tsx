import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button, List as PaperList, ListIconProps } from 'react-native-paper'
import styled from 'styled-components/native'

import Text from './base/Text'

const Header = styled.View({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingStart: 16,
  paddingEnd: 8,
  paddingTop: 16,
})

const renderClockIcon = (props: Omit<ListIconProps, 'icon'>) => <PaperList.Icon {...props} icon='clock-outline' />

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

  return (
    <View>
      <Header>
        <Text variant='subtitle1' accessibilityRole='header'>
          {t($ => $.search.recentSearches)}
        </Text>
        <Button mode='text' onPress={onClear}>
          {t($ => $.search.clearSearchHistory)}
        </Button>
      </Header>
      {searchHistory.map(query => (
        <PaperList.Item
          key={query}
          title={query}
          left={renderClockIcon}
          onPress={() => onSelect(query)}
          role='button'
        />
      ))}
    </View>
  )
}

export default SearchHistory
