import React, { ReactElement, ReactNode } from 'react'
import { TouchableRipple } from 'react-native-paper'
import styled from 'styled-components/native'

import { contentDirection } from '../constants/contentDirection'
import SimpleImage, { ImageSourceType } from './SimpleImage'
import Text from './base/Text'

const ListItemView = styled.View<{ language: string }>(({ language }) => ({
  flexDirection: contentDirection(language),
  paddingVertical: 12,
  paddingHorizontal: 0,
  gap: 8,
  alignItems: 'center',
}))

const Thumbnail = styled(SimpleImage)({
  width: 75,
  height: 75,
  flexShrink: 0,
})

const Description = styled.View({
  height: '100%',
  flex: 1,
})

const TitleRow = styled.View({
  flexDirection: 'row',
  gap: 8,
  justifyContent: 'space-between',
})

type ListItemProps = {
  thumbnail: ImageSourceType
  title: string
  language: string
  children?: ReactNode
  icon?: ReactNode
  navigateTo: () => void
}

const ListItem = ({ language, title, thumbnail, children, icon, navigateTo }: ListItemProps): ReactElement => (
  <TouchableRipple borderless onPress={navigateTo} accessibilityLanguage={language} role='link'>
    <ListItemView language={language}>
      <Thumbnail source={thumbnail} />
      <Description>
        <TitleRow>
          <Text variant='h6' style={{ flex: 1, flexWrap: 'wrap' }}>
            {title}
          </Text>
          {icon}
        </TitleRow>
        {children}
      </Description>
    </ListItemView>
  </TouchableRipple>
)

export default ListItem
