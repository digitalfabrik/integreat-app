import React, { ReactElement, ReactNode } from 'react'
import { StyleProp, ViewStyle } from 'react-native'
import styled from 'styled-components/native'

const Wrapper = styled.View(({ theme }) => ({
  flex: 1,
  backgroundColor: theme.colors.background,
}))

type LayoutProps = {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

const Layout = ({ children, style }: LayoutProps): ReactElement => <Wrapper style={style}>{children}</Wrapper>

export default Layout
