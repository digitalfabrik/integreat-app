import React, { ReactElement } from 'react'
import { ScrollView } from 'react-native'
import styled from 'styled-components/native'

import Text from './base/Text'

const Container = styled.View<{ width: number }>(({ width }) => ({
  display: 'flex',
  justifyContent: 'space-around',
  paddingVertical: 32,
  paddingHorizontal: 16,
  flex: 1,
  width,
}))

const TextContainer = styled.View({
  paddingVertical: 0,
  paddingHorizontal: 24,
  gap: 10,
  minHeight: 150,
})

const ContentContainer = styled.View<{ description: boolean }>(({ description }) => ({
  flex: description ? 2 : 2 + 1,
}))

export type SlideContentType = {
  key: string
  title: string
  description?: string
  Content: ReactElement
}

type SlideContentProps = {
  item: SlideContentType
  width: number
}

const SlideContent = ({ item, width }: SlideContentProps): ReactElement => (
  <ScrollView
    contentContainerStyle={{
      flexGrow: 1,
    }}>
    <Container width={width}>
      <ContentContainer description={item.description !== undefined}>{item.Content}</ContentContainer>
      {!!item.description && (
        <TextContainer>
          <Text variant='h4' style={{ marginTop: 8 }}>
            {item.title}
          </Text>
          <Text variant='body1'>{item.description}</Text>
        </TextContainer>
      )}
    </Container>
  </ScrollView>
)

export default SlideContent
