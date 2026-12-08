import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Appbar } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import { SearchRouteType } from 'shared'

import { NavigationProps, RouteProps } from '../constants/NavigationTypes'
import { HeaderContainer } from './Header'
import HeaderMenu from './HeaderMenu'
import SearchInput from './SearchInput'

const Horizontal = styled.View`
  background-color: ${props => props.theme.colors.surfaceVariant};
  flex: 1;
  flex-direction: row;
  align-items: center;
`

type SearchHeaderProps = {
  navigation: NavigationProps<SearchRouteType>
  route: RouteProps<SearchRouteType>
  query: string
  onSearchChanged: (query: string) => void
}

const SearchHeader = ({ query, navigation, route, onSearchChanged }: SearchHeaderProps): ReactElement => {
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
          value={query}
          placeholderText={t($ => $.search.searchContent)}
          style={{ flex: 1 }}
        />
        <HeaderMenu
          navigation={navigation}
          route={route}
          feedbackQuery={query || undefined}
          visible={menuVisible}
          setVisible={setMenuVisible}
          menuItems={[]}
        />
      </Horizontal>
    </HeaderContainer>
  )
}

export default SearchHeader
