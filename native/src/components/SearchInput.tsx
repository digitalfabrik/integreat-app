import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, StyleProp, View, ViewStyle } from 'react-native'
import { TextInput } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import Text from './base/Text'

const InputWrapper = styled.View({
  marginHorizontal: 4,
  flexGrow: 1,
  justifyContent: 'center',
  paddingVertical: 10,
})

type SearchInputProps = {
  placeholderText?: string | undefined
  value: string
  setValue: (value: string) => void
  onBlur?: () => void
  description?: string
  style?: StyleProp<ViewStyle>
  ariaLabel: string
  autoFocus?: boolean
}

const SearchInput = ({
  placeholderText,
  value,
  setValue,
  onBlur,
  description,
  style,
  ariaLabel,
  autoFocus = true,
}: SearchInputProps): ReactElement => {
  const { t } = useTranslation()
  const theme = useTheme()

  return (
    <View style={style}>
      <InputWrapper>
        <TextInput
          multiline={false}
          autoFocus={autoFocus}
          onBlur={() => {
            Keyboard.dismiss()
            onBlur?.()
          }}
          placeholderTextColor={theme.colors.onSurfaceVariant}
          placeholder={placeholderText}
          aria-label={ariaLabel}
          value={value}
          onChangeText={setValue}
          returnKeyType='search'
          role='searchbox'
          mode='outlined'
          outlineStyle={{ borderRadius: 24 }}
          style={{ height: 48, backgroundColor: theme.colors.surfaceVariant }}
          contentStyle={{ marginRight: 0, paddingRight: 56 }}
          textColor={theme.colors.onSurface}
          right={
            value ? (
              <TextInput.Icon
                icon='close'
                onPress={() => setValue('')}
                accessibilityLabel={t($ => $.common.actions.clearInput)}
                color={theme.colors.onSurfaceVariant}
              />
            ) : (
              <TextInput.Icon
                icon='magnify'
                accessible={false}
                focusable={false}
                color={theme.colors.onSurfaceVariant}
              />
            )
          }
        />
      </InputWrapper>
      {!!description && (
        <Text variant='body3' style={{ paddingLeft: 28 }}>
          {description}
        </Text>
      )}
    </View>
  )
}

export default SearchInput
