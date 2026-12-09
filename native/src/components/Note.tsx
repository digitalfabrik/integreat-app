import React, { ReactElement } from 'react'
import styled, { useTheme } from 'styled-components/native'

import Icon from './base/Icon'
import Text from './base/Text'

const NoteBox = styled.View({
  marginTop: 12,
  padding: 12,
  flexDirection: 'row',
})

const StyledIcon = styled(Icon)({
  alignSelf: 'center',
  marginRight: 12,
})

type NoteProps = {
  text: string
}

const Note = ({ text }: NoteProps): ReactElement => {
  const theme = useTheme()
  return (
    <NoteBox>
      <StyledIcon color={theme.colors.error} source='alert-circle-outline' />
      <Text
        variant='body3'
        style={{
          color: theme.colors.error,
          flex: 1,
          flexWrap: 'wrap',
        }}>
        {text}
      </Text>
    </NoteBox>
  )
}

export default Note
