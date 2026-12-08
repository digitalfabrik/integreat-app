import React, { ReactElement } from 'react'
import styled from 'styled-components/native'

import SelectorItemModel from '../models/SelectorItemModel'
import SelectorItem from './SelectorItem'

export const Wrapper = styled.View(({ theme }) => ({
  display: 'flex',
  width: '100%',
  flexDirection: 'column',
  flexWrap: 'nowrap',
  justifyContent: 'center',
  color: theme.colors.onSurface,
  textAlign: 'center',
  alignItems: 'center',
}))

type SelectorProps = {
  items: SelectorItemModel[]
  selectedItemCode: string | null
}

const Selector = ({ items, selectedItemCode }: SelectorProps): ReactElement => (
  <Wrapper>
    {items.map(item => (
      <SelectorItem key={item.code} model={item} selected={selectedItemCode === item.code} />
    ))}
  </Wrapper>
)

export default Selector
