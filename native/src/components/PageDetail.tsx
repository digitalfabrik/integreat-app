import React, { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { TouchableRipple } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import { InternalPathnameParser } from 'shared'

import buildConfig from '../constants/buildConfig'
import useNavigate from '../hooks/useNavigate'
import useOpenExternalUrl from '../utils/openExternalUrl'
import Icon from './base/Icon'
import Text from './base/Text'

const DetailContainer = styled.View<{ widthPadding?: boolean }>(({ theme, widthPadding }) => ({
  flexDirection: 'row',
  color: theme.colors.onSurface,
  alignItems: 'center',
  ...(widthPadding ? { paddingInlineStart: 32 } : { paddingInlineStart: 0 }),
}))

const StyledIcon = styled(Icon)(({ theme }) => ({
  color: theme.colors.onSurfaceVariant,
  marginInlineEnd: 8,
}))

type PageDetailProps = {
  identifier?: string
  icon?: string
  information: string
  language: string
  path?: string | null
  isExternalUrl?: boolean
  accessibilityLabel?: string | undefined
}

const PageDetail = ({
  identifier,
  icon,
  information,
  language,
  path,
  isExternalUrl,
  accessibilityLabel,
}: PageDetailProps): ReactElement => {
  const { navigateTo } = useNavigate()
  const openExternalUrl = useOpenExternalUrl()
  const theme = useTheme()
  const route = path ? new InternalPathnameParser(path, language, buildConfig().featureFlags.fixedRegion).route() : null

  const styles = StyleSheet.create({
    buttonText: {
      color: theme.colors.primary,
      textDecorationLine: 'underline',
      textDecorationColor: theme.colors.primary,
    },
    styledText: {
      color: theme.colors.onSurfaceVariant,
      flexShrink: 1,
    },
  })

  const handlePress = () => {
    if (isExternalUrl && path) {
      openExternalUrl(path)
    } else {
      navigateTo(route)
    }
  }

  return (
    <DetailContainer widthPadding={!icon && !identifier}>
      {!!identifier && (
        <Text variant='h6' style={{ alignSelf: 'flex-start' }}>
          {identifier}:
        </Text>
      )}
      {!!icon && <StyledIcon source={icon} />}
      {route ? (
        <TouchableRipple accessibilityLabel={accessibilityLabel} onPress={handlePress} style={{ flexShrink: 1 }}>
          <Text variant='body2' style={styles.buttonText}>
            {information}
          </Text>
        </TouchableRipple>
      ) : (
        <Text variant='body2' style={styles.styledText}>
          {information}
        </Text>
      )}
    </DetailContainer>
  )
}

export default PageDetail
