import { range } from 'lodash'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import { TouchableRipple } from 'react-native-paper'
import styled from 'styled-components/native'

const DotsContainer = styled.View(({ theme }) => ({
  height: 12,
  paddingTop: 10,
  paddingHorizontal: 10,
  paddingBottom: 20,
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: theme.colors.background,
}))

const Dot = styled.View<{ isActive: boolean }>(({ theme, isActive }) => ({
  width: 12,
  height: 12,
  borderRadius: 6,
  backgroundColor: isActive ? theme.colors.onSurface : theme.colors.action.disabled,
}))

const styles = StyleSheet.create({
  TouchableRippleStyle: {
    width: 35,
    height: 35,
    marginHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
})

type PaginationProps = {
  slideCount: number
  currentSlide: number
  goToSlide: (index: number) => void
}

const Pagination = ({ slideCount, currentSlide, goToSlide }: PaginationProps): ReactElement => {
  const goToSlideIndex = (index: number) => () => goToSlide(index)
  const { t } = useTranslation()

  return (
    <DotsContainer>
      {range(slideCount).map(index => (
        <TouchableRipple
          borderless
          key={index}
          style={styles.TouchableRippleStyle}
          onPress={goToSlideIndex(index)}
          role='link'
          accessibilityLabel={t($ => $.common.actions.goToPage, {
            number: index + 1,
          })}>
          <Dot isActive={index === currentSlide} />
        </TouchableRipple>
      ))}
    </DotsContainer>
  )
}

export default Pagination
