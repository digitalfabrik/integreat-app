import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyboardAvoidingView, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import styled, { useTheme } from 'styled-components/native'

import {
  addToSearchHistory,
  filterSearchResultsByType,
  getSearchResultType,
  MAX_SEARCH_RESULTS,
  parseHTML,
  SearchResultType,
  SearchRouteType,
  useDebounce,
  useSearch,
} from 'shared'
import { ExtendedDocumentModel } from 'shared/api'

import { SearchHistoryIcon } from '../assets'
import Layout from '../components/Layout'
import List from '../components/List'
import SearchFeedback from '../components/SearchFeedback'
import SearchHeader from '../components/SearchHeader'
import SearchHistory from '../components/SearchHistory'
import SearchListItem from '../components/SearchListItem'
import SearchResultTypeFilter from '../components/SearchResultTypeFilter'
import Icon from '../components/base/Icon'
import Text from '../components/base/Text'
import { NavigationProps } from '../constants/NavigationTypes'
import useAnnounceSearchResultsIOS from '../hooks/useAnnounceSearchResultsIOS'
import useCaptureError from '../hooks/useCaptureError'
import { useAppContext } from '../hooks/useRegionAppContext'

const SearchHint = styled.View({
  alignItems: 'center',
  gap: 16,
  padding: 16,
})

export type SearchProps = {
  navigation: NavigationProps<SearchRouteType>
  userLanguageDocuments: ExtendedDocumentModel[]
  sourceLanguageDocuments: ExtendedDocumentModel[]
  languageCode: string
  regionCode: string
  initialSearchText: string
  isChatEnabled: boolean
}

const Search = ({
  navigation,
  userLanguageDocuments,
  sourceLanguageDocuments,
  languageCode,
  regionCode,
  initialSearchText,
  isChatEnabled,
}: SearchProps): ReactElement | null => {
  const [query, setQuery] = useState<string>(initialSearchText)
  const [resultType, setResultType] = useState<SearchResultType>()
  const debouncedQuery = useDebounce(query)
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const { settings, updateSettings } = useAppContext()

  const { data, error } = useSearch({
    userLanguageDocuments,
    moreDocuments: sourceLanguageDocuments,
    query: debouncedQuery,
    userLanguageCode: languageCode,
  })
  const { resultTypes, selectedResultType, filteredResults } = filterSearchResultsByType(data, resultType)
  const searchResults = filteredResults.slice(0, MAX_SEARCH_RESULTS)
  const hasResults = searchResults.length > 0

  const searchFeedback = (
    <SearchFeedback
      key={debouncedQuery}
      language={languageCode}
      regionCode={regionCode}
      query={debouncedQuery}
      hasResults={hasResults}
      isChatEnabled={isChatEnabled}
    />
  )

  useCaptureError(error)
  useAnnounceSearchResultsIOS(searchResults)

  const renderItem = ({ item }: { item: ExtendedDocumentModel }) => (
    <SearchListItem
      key={item.path}
      title={item.title}
      contentWithoutHtml={parseHTML(item.content)}
      language={languageCode}
      query={debouncedQuery}
      path={item.path}
      type={getSearchResultType(item)}
    />
  )

  return (
    <Layout>
      <SearchHeader
        navigation={navigation}
        query={query}
        onSearchChanged={setQuery}
        onSearchBlur={() =>
          updateSettings(oldSettings => ({ searchHistory: addToSearchHistory(oldSettings.searchHistory, query) }))
        }
      />
      <KeyboardAvoidingView behavior='padding' keyboardVerticalOffset={insets.top + insets.bottom} style={{ flex: 1 }}>
        {query.length === 0 ? (
          <ScrollView keyboardShouldPersistTaps='handled'>
            <SearchHint>
              <Icon icon={SearchHistoryIcon} style={{ width: 96, height: 88 }} />
              <Text variant='body2' style={{ alignSelf: 'stretch', color: theme.colors.onSurfaceVariant }}>
                {t($ => $.search.hint)}
              </Text>
            </SearchHint>
            <SearchHistory
              searchHistory={settings.searchHistory}
              onSelect={setQuery}
              onClear={() => updateSettings({ searchHistory: [] })}
            />
          </ScrollView>
        ) : (
          debouncedQuery.length > 0 && (
            <>
              <SearchResultTypeFilter types={resultTypes} value={selectedResultType} onChange={setResultType} />
              <Text
                variant='body2'
                style={{ margin: 16, color: theme.colors.onSurfaceVariant }}
                accessibilityLiveRegion={searchResults.length === 0 ? 'assertive' : 'polite'}>
                {t($ => $.search.resultCount, { count: searchResults.length })}
              </Text>
              <List
                items={searchResults}
                renderItem={renderItem}
                style={{ flex: 1 }}
                keyboardShouldPersistTaps='handled'
                footer={hasResults ? searchFeedback : undefined}
                noItemsMessage={hasResults ? undefined : searchFeedback}
              />
            </>
          )
        )}
      </KeyboardAvoidingView>
    </Layout>
  )
}

export default Search
