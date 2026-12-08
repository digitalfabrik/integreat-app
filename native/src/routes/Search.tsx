import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyboardAvoidingView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from 'styled-components/native'

import {
  MAX_SEARCH_RESULTS,
  parseHTML,
  RATING_NEGATIVE,
  SEARCH_ROUTE,
  SearchRouteType,
  useDebounce,
  useSearch,
} from 'shared'
import { ExtendedDocumentModel } from 'shared/api'

import Layout from '../components/Layout'
import List from '../components/List'
import SearchHeader from '../components/SearchHeader'
import SearchListItem from '../components/SearchListItem'
import Text from '../components/base/Text'
import { NavigationProps, RouteProps } from '../constants/NavigationTypes'
import useAnnounceSearchResultsIOS from '../hooks/useAnnounceSearchResultsIOS'
import useCaptureError from '../hooks/useCaptureError'
import { FeedbackContainer } from './FeedbackContainer'

export type SearchProps = {
  navigation: NavigationProps<SearchRouteType>
  route: RouteProps<SearchRouteType>
  userLanguageDocuments: ExtendedDocumentModel[]
  sourceLanguageDocuments: ExtendedDocumentModel[]
  languageCode: string
  regionCode: string
  initialSearchText: string
  isChatEnabled: boolean
}

const Search = ({
  navigation,
  route,
  userLanguageDocuments,
  sourceLanguageDocuments,
  languageCode,
  regionCode,
  initialSearchText,
  isChatEnabled,
}: SearchProps): ReactElement | null => {
  const [query, setQuery] = useState<string>(initialSearchText)
  const debouncedQuery = useDebounce(query)
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()

  const { data, error } = useSearch({
    userLanguageDocuments,
    moreDocuments: sourceLanguageDocuments,
    query: debouncedQuery,
    userLanguageCode: languageCode,
  })
  const searchResults = data.slice(0, MAX_SEARCH_RESULTS)
  const hasResults = searchResults.length > 0

  const searchFeedback = (
    <FeedbackContainer
      key={debouncedQuery}
      routeName={SEARCH_ROUTE}
      language={languageCode}
      regionCode={regionCode}
      rating={hasResults ? undefined : RATING_NEGATIVE}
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
    />
  )

  return (
    <Layout>
      <SearchHeader navigation={navigation} route={route} query={query} onSearchChanged={setQuery} />
      <KeyboardAvoidingView behavior='padding' keyboardVerticalOffset={insets.top + insets.bottom} style={{ flex: 1 }}>
        {debouncedQuery.length > 0 && (
          <>
            <Text
              variant='body2'
              style={{ margin: 12, marginHorizontal: 20, color: theme.colors.onSurfaceVariant }}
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
        )}
      </KeyboardAvoidingView>
    </Layout>
  )
}

export default Search
