import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import React, { ReactElement, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'

import {
  addToSearchHistory,
  filterSearchResultsByType,
  getSearchResultType,
  parseHTML,
  pathnameFromRouteInformation,
  SEARCH_ROUTE,
  useSearch,
  SEARCH_QUERY_KEY,
  useDebounce,
  MAX_SEARCH_RESULTS,
} from 'shared'
import { ExtendedDocumentModel } from 'shared/api'
import { config } from 'translations'

import { SearchHistoryIcon } from '../assets'
import FailureSwitcherWithHelmet from '../components/FailureSwitcherWithHelmet'
import Helmet from '../components/Helmet'
import RegionContentLayout, { RegionContentLayoutProps } from '../components/RegionContentLayout'
import SearchFeedback from '../components/SearchFeedback'
import SearchHistory from '../components/SearchHistory'
import SearchInput from '../components/SearchInput'
import SearchListItem from '../components/SearchListItem'
import SearchResultTypeFilter from '../components/SearchResultTypeFilter'
import SkeletonList from '../components/SkeletonList'
import List from '../components/base/List'
import Svg from '../components/base/Svg'
import { cmsApiBaseUrl } from '../constants/urls'
import useCaptureError from '../hooks/useCaptureError'
import useLoadSearchDocuments from '../hooks/useLoadSearchDocuments'
import useLocalStorage, { SEARCH_HISTORY_STORAGE_KEY } from '../hooks/useLocalStorage'
import useQueryParam from '../hooks/useQueryParam'
import { RegionRouteProps } from './index'

type SearchResultsProps = {
  query: string
  loading: boolean
  results: ExtendedDocumentModel[]
  isChatEnabled: boolean
}

const SearchResults = ({ query, loading, results, isChatEnabled }: SearchResultsProps): ReactElement | null => {
  const { t } = useTranslation()
  const [searchFilter, setSearchFilter] = useQueryParam('searchFilter', { replace: true })

  if (query.length === 0) {
    return null
  }

  if (loading) {
    return <SkeletonList listItemHeight={64} />
  }

  const { resultTypes, selectedResultType, filteredResults } = filterSearchResultsByType(results, searchFilter)
  const searchResults = filteredResults.slice(0, MAX_SEARCH_RESULTS)

  const items = searchResults.map(result => (
    <SearchListItem
      key={result.path}
      title={result.title}
      contentWithoutHtml={parseHTML(result.content)}
      query={query}
      path={result.path}
      type={getSearchResultType(result)}
    />
  ))

  return (
    <>
      <SearchResultTypeFilter types={resultTypes} value={selectedResultType} onChange={setSearchFilter} />
      <Typography variant='subtitle2' aria-live={searchResults.length === 0 ? 'assertive' : 'polite'}>
        {t($ => $.search.resultCount, { count: searchResults.length })}
      </Typography>
      <List items={items} noItemsMessage={<span />} />
      <SearchFeedback key={query} hasResults={searchResults.length > 0} isChatEnabled={isChatEnabled} />
    </>
  )
}

const SearchPage = ({ region, regionCode, languageCode }: RegionRouteProps): ReactElement | null => {
  const [queryParams, setQueryParams] = useSearchParams()
  const [query, setQuery] = useState(queryParams.get(SEARCH_QUERY_KEY) ?? '')
  const { t } = useTranslation()
  const sourceLanguage = config.sourceLanguage
  const debouncedQuery = useDebounce(query)

  useEffect(() => {
    setQueryParams(
      previous => {
        if (debouncedQuery.length > 0) {
          previous.set(SEARCH_QUERY_KEY, debouncedQuery)
        } else {
          previous.delete(SEARCH_QUERY_KEY)
        }
        return previous
      },
      { replace: true },
    )
  }, [debouncedQuery, setQueryParams])

  const {
    data: userLanguageDocuments,
    loading: documentsLoading,
    error: documentsError,
  } = useLoadSearchDocuments({ regionCode, languageCode, cmsApiBaseUrl })

  const { data: sourceLanguageData } = useLoadSearchDocuments({
    regionCode,
    languageCode: sourceLanguage,
    cmsApiBaseUrl,
  })
  const sourceLanguageDocuments = languageCode !== sourceLanguage ? sourceLanguageData : []

  const { data, loading, error } = useSearch({
    userLanguageDocuments,
    moreDocuments: sourceLanguageDocuments,
    query: debouncedQuery,
    userLanguageCode: languageCode,
  })

  const [searchHistory, setSearchHistory] = useLocalStorage<string[]>({
    key: SEARCH_HISTORY_STORAGE_KEY,
    initialValue: [],
  })

  const isChatEnabled = region?.chatEnabled

  useCaptureError(documentsError ?? error)

  if (!region) {
    return null
  }

  const languageChangePaths = region.languages.map(({ code, name }) => ({
    path: `${pathnameFromRouteInformation({
      route: SEARCH_ROUTE,
      regionCode,
      languageCode: code,
    })}/?${SEARCH_QUERY_KEY}=${query}`,
    name,
    code,
  }))

  const layoutParams: Omit<RegionContentLayoutProps, 'isLoading'> = {
    region,
    languageChangePaths,
    languageCode,
    pageTitle: null,
    slug: null,
  }

  if (error) {
    return (
      <RegionContentLayout isLoading={false} {...layoutParams}>
        <FailureSwitcherWithHelmet error={error} />
      </RegionContentLayout>
    )
  }

  return (
    <RegionContentLayout isLoading={false} {...layoutParams}>
      <Helmet
        pageTitle={`${t($ => $.search.title)} - ${region.name}`}
        languageChangePaths={languageChangePaths}
        regionModel={region}
      />
      <Stack sx={{ paddingTop: 4, gap: 2 }}>
        <SearchInput
          id='search-content'
          ariaLabel={t($ => $.search.searchContent)}
          filterText={query}
          placeholderText={t($ => $.search.searchContent)}
          onFilterTextChange={setQuery}
          onBlur={() => setSearchHistory(previous => addToSearchHistory(previous, query))}
          autoFocus
        />
        {query.length === 0 ? (
          <>
            <Stack sx={{ alignItems: 'center', gap: 2 }}>
              <Svg src={SearchHistoryIcon} width={96} height={88} />
              <Typography variant='body2' sx={{ alignSelf: 'stretch', color: 'text.secondary' }}>
                {t($ => $.search.hint)}
              </Typography>
            </Stack>
            <SearchHistory searchHistory={searchHistory} onSelect={setQuery} onClear={() => setSearchHistory([])} />
          </>
        ) : (
          <SearchResults
            results={data}
            query={debouncedQuery}
            loading={documentsLoading || loading}
            isChatEnabled={isChatEnabled ?? false}
          />
        )}
      </Stack>
    </RegionContentLayout>
  )
}

export default SearchPage
