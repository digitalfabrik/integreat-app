import React, { memo, ReactElement, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import { List as PaperList } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import { getExcerpt, InternalPathnameParser, SearchResultType } from 'shared'

import { SEARCH_PREVIEW_MAX_CHARS } from '../constants'
import buildConfig from '../constants/buildConfig'
import { contentAlignment, isContentDirectionReversalRequired } from '../constants/contentDirection'
import useNavigate from '../hooks/useNavigate'
import Highlighter from './Highlighter'
import Text from './base/Text'

const HighlighterCategoryTitle = styled(Highlighter)<{ language: string }>(({ theme, language }) => ({
  textAlign: contentAlignment(language),
  color: theme.colors.onSurface,
  fontWeight: 'bold',
  flexShrink: 1,
}))

const TypeTag = styled.View<{ language: string }>(({ theme, language }) => ({
  alignSelf: isContentDirectionReversalRequired(language) ? 'flex-end' : 'flex-start',
  justifyContent: 'center',
  minHeight: 24,
  borderRadius: 16,
  paddingHorizontal: 8,
  marginBottom: 8,
  backgroundColor: theme.colors.surfaceVariant,
}))

type SearchListItemProps = {
  title: string
  contentWithoutHtml: string
  language: string
  query: string
  path: string
  type: SearchResultType
}

const SearchListItem = ({
  language,
  title,
  contentWithoutHtml,
  query,
  path,
  type,
}: SearchListItemProps): ReactElement => {
  const { t } = useTranslation()
  const theme = useTheme()
  const { navigateTo } = useNavigate()
  const excerpt = getExcerpt(contentWithoutHtml, { query, maxChars: SEARCH_PREVIEW_MAX_CHARS })

  const renderTitle = useCallback(
    (titleProps: { fontSize: number }) => (
      <View>
        <TypeTag language={language}>
          <Text
            variant='body3'
            style={{ color: theme.colors.primary, fontFamily: buildConfig().fonts.native.contentFontBold }}>
            {t($ => $.search.types[type])}
          </Text>
        </TypeTag>
        <HighlighterCategoryTitle
          language={language}
          text={title}
          search={query}
          style={{ fontSize: titleProps.fontSize }}
        />
      </View>
    ),
    [language, query, t, theme.colors.primary, title, type],
  )

  const styles = StyleSheet.create({
    ListItemStyle: {
      marginHorizontal: 16,
    },
  })

  const routeInformation = new InternalPathnameParser(path, language, buildConfig().featureFlags.fixedRegion).route()
  if (!routeInformation) {
    return <View />
  }

  return (
    <PaperList.Item
      titleNumberOfLines={0}
      descriptionNumberOfLines={0}
      borderless
      title={renderTitle}
      description={excerpt.length > 0 ? <Highlighter search={query} text={excerpt} /> : undefined}
      onPress={() => navigateTo(routeInformation)}
      role='link'
      accessibilityHint={t($ => $.search.viewResult)}
      accessibilityLanguage={language}
      style={styles.ListItemStyle}
    />
  )
}

export default memo(SearchListItem)
