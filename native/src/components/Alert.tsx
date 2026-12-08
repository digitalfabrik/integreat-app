import React, { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, IconButton } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import Text from '../components/base/Text'

const AlertContainer = styled.View<{ $backgroundColor: string }>(({ $backgroundColor }) => ({
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: $backgroundColor,
  borderRadius: 8,
  padding: 16,
}))

const CloseButton = styled(IconButton)({
  position: 'absolute',
  top: 0,
  right: 4,
})

const Content = styled.View({
  flexDirection: 'row',
  alignItems: 'flex-start',
  marginVertical: 16,
  marginHorizontal: 0,
  gap: 8,
})

const TextWrapper = styled.View({
  flex: 1,
  gap: 4,
})

const StyledText = styled(Text)<{ $color: string }>(({ $color }) => ({
  color: $color,
}))

type AlertSeverity = 'success' | 'info' | 'warning' | 'error'

const icons: Record<AlertSeverity, string> = {
  success: 'check-circle-outline',
  info: 'information-outline',
  warning: 'alert-outline',
  error: 'alert-circle-outline',
}

type AlertProps = {
  severity: AlertSeverity
  title: string
  description: string
  onClose: () => void
  actions?: ReactNode
}

const Alert = ({ severity, title, description, onClose, actions }: AlertProps): ReactElement => {
  const { t } = useTranslation()
  const theme = useTheme()
  const colors = theme.colors.alert[severity]

  return (
    <AlertContainer $backgroundColor={colors.background} accessible role='alert' accessibilityLiveRegion='assertive'>
      <CloseButton
        icon='close'
        iconColor={colors.text}
        onPress={onClose}
        accessibilityLabel={t($ => $.common.actions.close)}
      />
      <Content>
        <Icon source={icons[severity]} size={32} color={theme.colors[severity]} />
        <TextWrapper>
          <StyledText $color={colors.text} variant='subtitle1'>
            {title}
          </StyledText>
          <StyledText $color={colors.text} variant='body2'>
            {description}
          </StyledText>
          {actions}
        </TextWrapper>
      </Content>
    </AlertContainer>
  )
}

export default Alert
