import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import { Chip, useTheme } from 'react-native-paper'
import styled from 'styled-components/native'

import { PlaceModel } from 'shared/api'

import { NotAccessibleIcon } from '../assets'
import SimpleImage from './SimpleImage'
import Icon from './base/Icon'
import Text from './base/Text'

const ChipsContainer = styled.View({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: 8,
})

const ChipCategoryIcon = styled(SimpleImage)(({ theme }) => ({
  color: theme.colors.onSurface,
  width: 24,
  height: 24,
  marginInlineStart: 8,
}))

const StyledIcon = styled(Icon)(({ theme }) => ({
  marginInlineStart: 8,
  color: theme.colors.onSurface,
}))

const PlaceChips = ({ place }: { place: PlaceModel }): ReactElement => {
  const theme = useTheme()
  const { t } = useTranslation()

  const styles = StyleSheet.create({
    chip: {
      borderRadius: 32,
      borderColor: theme.colors.onSurfaceDisabled,
    },
  })

  const barrierFreeChip =
    place.barrierFree === true ? (
      <Chip avatar={<StyledIcon source='wheelchair-accessibility' />} style={styles.chip} mode='outlined'>
        <Text variant='body2'>{t($ => $.places.accessible)}</Text>
      </Chip>
    ) : (
      <Chip avatar={<StyledIcon icon={NotAccessibleIcon} />} style={styles.chip} mode='outlined'>
        <Text variant='body2'>{t($ => $.places.notAccessible)}</Text>
      </Chip>
    )

  return (
    <ChipsContainer>
      <Chip avatar={<ChipCategoryIcon source={place.category.icon} />} mode='outlined' style={styles.chip}>
        <Text variant='body2'>{place.category.name}</Text>
      </Chip>
      {place.organization !== null && (
        <Chip mode='outlined' style={styles.chip}>
          <Text variant='body2'>{place.organization.name}</Text>
        </Chip>
      )}
      {place.barrierFree !== null && barrierFreeChip}
    </ChipsContainer>
  )
}

export default PlaceChips
