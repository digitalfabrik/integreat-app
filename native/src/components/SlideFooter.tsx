import { TFunction } from 'i18next'
import React, { ReactElement } from 'react'
import { Button } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import Pagination from './Pagination'

const ButtonContainer = styled.View({
  width: '100%',
  flexDirection: 'row',
  justifyContent: 'space-between',
  paddingVertical: 0,
  paddingHorizontal: 20,
})

const SideFooterContainer = styled.View({
  gap: 20,
})

type SlideFooterProps = {
  slideCount: number
  currentSlide: number
  goToSlide: (index: number) => void
  onDone: () => void
  t: TFunction
}

const SlideFooter = ({ onDone, slideCount, goToSlide, currentSlide, t }: SlideFooterProps): ReactElement => {
  const theme = useTheme()
  const goToNextSlide = () => goToSlide(currentSlide + 1)

  const isLastSlide = currentSlide === slideCount - 1
  return (
    <SideFooterContainer>
      <Pagination slideCount={slideCount} currentSlide={currentSlide} goToSlide={goToSlide} />
      <ButtonContainer>
        <Button
          mode='text'
          labelStyle={{
            color: isLastSlide ? theme.colors.action.disabled : theme.colors.onBackground,
            fontSize: 14,
          }}
          onPress={onDone}
          disabled={isLastSlide}>
          {t($ => $.common.actions.skip)}
        </Button>

        <Button
          mode='elevated'
          buttonColor={theme.colors.primary}
          labelStyle={{
            color: theme.colors.onPrimary,
            fontSize: 14,
          }}
          onPress={isLastSlide ? onDone : goToNextSlide}>
          {t($ => $.common.actions.next)}
        </Button>
      </ButtonContainer>
    </SideFooterContainer>
  )
}

export default SlideFooter
