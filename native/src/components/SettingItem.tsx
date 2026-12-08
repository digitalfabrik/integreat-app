import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { View, Role, StyleSheet } from 'react-native'
import { TouchableRipple } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import { contentAlignment } from '../constants/contentDirection'
import Switch from './base/Switch'
import Text from './base/Text'

const TITLE_FONT_SIZE_REGULAR = 14
const TITLE_FONT_SIZE_BIG = 16

const PadView = styled.View(({ theme }) => ({
  padding: 16,
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: theme.colors.background,
}))

const ContentContainer = styled.View({
  flex: 1,
  justifyContent: 'center',
  alignItems: 'flex-start',
})

const FlexEndContainer = styled.View<{ language: string }>(({ language }) => ({
  justifyContent: 'center',
  alignItems: 'flex-end',
  ...(contentAlignment(language) === 'left' ? { paddingLeft: 24 } : { paddingRight: 24 }),
}))

const BadgeContainer = styled.View({
  flexDirection: 'row',
  alignItems: 'center',
})

const Badge = styled.View<{ enabled: boolean }>(({ enabled }) => ({
  width: 8,
  height: 8,
  borderRadius: 4,
  backgroundColor: enabled ? 'limegreen' : 'red',
}))

type SettingItemValueProps = {
  onPress: () => void
  hasBadge: boolean
  value: boolean
}

const SettingsItemValue = ({ value, hasBadge, onPress }: SettingItemValueProps): ReactElement => {
  const { t } = useTranslation()
  if (hasBadge) {
    return (
      <BadgeContainer>
        <Badge enabled={value} />
        <Text> {value ? t($ => $.common.state.enabled) : t($ => $.common.state.disabled)}</Text>
      </BadgeContainer>
    )
  }
  return (
    <Switch accessible={false} importantForAccessibility='no-hide-descendants' onValueChange={onPress} value={value} />
  )
}

type SettingItemProps = {
  title: string
  description?: string
  onPress: () => Promise<void>
  bigTitle?: boolean
  role?: Role
  hasBadge?: boolean
  value: boolean | null
}

const SettingItem = ({
  title,
  description,
  onPress,
  value,
  bigTitle,
  role,
  hasBadge = false,
}: SettingItemProps): ReactElement => {
  const theme = useTheme()
  const { i18n } = useTranslation('settings')

  const styles = StyleSheet.create({
    title: {
      color: theme.colors.onSurface,
      fontSize: bigTitle ? TITLE_FONT_SIZE_BIG : TITLE_FONT_SIZE_REGULAR,
    },
    description: {
      color: theme.colors.onSurfaceVariant,
    },
  })

  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      accessible
      role={role ?? 'none'}
      accessibilityState={value !== null ? { checked: value } : undefined}>
      <PadView>
        <ContentContainer>
          <View>
            <Text variant='body1' style={styles.title}>
              {title}
            </Text>
          </View>
          {!!description && (
            <View>
              <Text variant='body2' style={styles.description}>
                {description}
              </Text>
            </View>
          )}
        </ContentContainer>
        <FlexEndContainer language={i18n.language}>
          {value !== null && <SettingsItemValue onPress={onPress} hasBadge={hasBadge} value={value} />}
        </FlexEndContainer>
      </PadView>
    </TouchableRipple>
  )
}

export default SettingItem
