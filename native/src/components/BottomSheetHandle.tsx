import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import styled from 'styled-components/native'

import dimensions from '../constants/dimensions'
import Icon from './base/Icon'
import Text from './base/Text'

const Handle = styled.Pressable({
  minHeight: dimensions.bottomSheetHandle.height,
  justifyContent: 'center',
  width: '100%',
  paddingTop: 12,
  paddingHorizontal: 0,
  paddingBottom: 8,
})

const StyledIcon = styled(Icon)({
  alignSelf: 'center',
  transform: 'scaleX(1.5)',
})

const StyledTitle = styled(Text)({
  marginVertical: 0,
  marginHorizontal: 24,
})

type BottomSheetHandleProps = {
  nextFocusForward?: number
  isFullscreen: boolean
  title?: string
  onPress: () => void
}

const BottomSheetHandle = ({
  nextFocusForward,
  isFullscreen,
  title,
  onPress,
}: BottomSheetHandleProps): ReactElement => {
  const { t } = useTranslation()
  return (
    <Handle
      focusable
      nextFocusForward={nextFocusForward}
      onPress={onPress}
      accessibilityLabel={t($ => (isFullscreen ? $.common.actions.showLess : $.common.actions.showMore))}
      accessibilityState={{ expanded: isFullscreen }}
      accessibilityHint={title}>
      <StyledIcon source={isFullscreen ? 'chevron-down' : 'chevron-up'} />
      {!!title && <StyledTitle variant='h5'>{title}</StyledTitle>}
    </Handle>
  )
}

export default BottomSheetHandle
