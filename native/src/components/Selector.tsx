import React, { ReactElement } from 'react'
import styled from 'styled-components/native'

import SelectorItemModel from '../models/SelectorItemModel'
import SelectorItem from './SelectorItem'

export const Wrapper = styled.View({
  width: '100%',
  justifyContent: 'center',
  alignItems: 'center',
})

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
