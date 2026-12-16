import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Appbar } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import { SEARCH_ROUTE, SearchRouteType } from 'shared'

import { NavigationProps } from '../constants/NavigationTypes'
import { HeaderContainer } from './Header'
import HeaderMenu from './HeaderMenu'
import SearchInput from './SearchInput'

const Horizontal = styled.View(({ theme }) => ({
  backgroundColor: theme.colors.surfaceVariant,
  flex: 1,
  flexDirection: 'row',
  alignItems: 'center',
}))

type SearchHeaderProps = {
  navigation: NavigationProps<SearchRouteType>
  query: string
  onSearchChanged: (query: string) => void
  onSearchBlur: () => void
}

const SearchHeader = ({ query, navigation, onSearchChanged, onSearchBlur }: SearchHeaderProps): ReactElement => {
  const [menuVisible, setMenuVisible] = useState(false)
  const { t } = useTranslation()
  const theme = useTheme()
  return (
    <HeaderContainer>
      <Horizontal>
        <Appbar.BackAction
          accessibilityRole='button'
          onPress={navigation.goBack}
          accessibilityLabel={t($ => $.common.actions.back)}
          style={{ backgroundColor: 'transparent' }}
          iconColor={theme.colors.onSurfaceVariant}
        />
        <SearchInput
          ariaLabel={t($ => $.search.searchContent)}
          setValue={onSearchChanged}
          onBlur={onSearchBlur}
          value={query}
          placeholderText={t($ => $.search.searchContent)}
          style={{ flex: 1 }}
        />
        <HeaderMenu
          navigation={navigation}
          routeName={SEARCH_ROUTE}
          feedbackQuery={query || undefined}
          visible={menuVisible}
          setVisible={setMenuVisible}
        />
      </Horizontal>
    </HeaderContainer>
  )
}

export default SearchHeader
