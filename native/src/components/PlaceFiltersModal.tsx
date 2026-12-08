import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SvgUri } from 'react-native-svg'
import styled from 'styled-components/native'

import { PlaceCategoryModel } from 'shared/api'

import Modal from './Modal'
import Icon from './base/Icon'
import Switch from './base/Switch'
import Text from './base/Text'
import ToggleButton from './base/ToggleButton'

const Container = styled(SafeAreaView)({
  flex: 1,
  flexDirection: 'column',
  alignItems: 'flex-start',
})

const Section = styled.View({
  paddingTop: 16,
  width: '100%',
})

const Row = styled.View({
  flexDirection: 'row',
  paddingTop: 16,
})
const StyledRow = styled(Row)({
  alignItems: 'center',
  justifyContent: 'center',
})

const FlexEnd = styled.View({
  justifyContent: 'flex-end',
})

const TileRow = styled(Row)({
  alignContent: 'space-between',
  justifyContent: 'center',
  flexWrap: 'wrap',
  gap: 16,
})

const StyledToggleButton = styled(ToggleButton)({
  marginBottom: 8,
})

const StyledSvgUri = styled(SvgUri)<{ active: boolean }>(({ theme, active }) => ({
  color: active ? theme.colors.onPrimary : theme.colors.onSurface,
}))

export type PlaceFilters = {
  placeCategoryFilter: PlaceCategoryModel | undefined
  currentlyOpenFilter: boolean
}

type PlaceFiltersModalProps = PlaceFilters & {
  closeModal: (filters: PlaceFilters) => void
  placeCategories: PlaceCategoryModel[]
  getPlacesCount: (filters: PlaceFilters) => number
}

const PlaceFiltersModal = ({
  closeModal,
  placeCategories,
  placeCategoryFilter,
  currentlyOpenFilter,
  getPlacesCount,
}: PlaceFiltersModalProps): ReactElement => {
  const [tempPlaceCategory, setTempPlaceCategory] = useState(placeCategoryFilter)
  const [tempCurrentlyOpen, setTempCurrentlyOpen] = useState(currentlyOpenFilter)
  const { t } = useTranslation()

  const filters = { placeCategoryFilter: tempPlaceCategory, currentlyOpenFilter: tempCurrentlyOpen }
  const close = () => closeModal(filters)
  const placesCount = getPlacesCount(filters)

  return (
    <Modal closeModal={close} title={t($ => $.places.filter.adjust)} modalVisible>
      <Container>
        <Section>
          <Row>
            <Text variant='h6'>{t($ => $.places.hours.title)}</Text>
          </Row>
          <StyledRow>
            <Icon source='clock-outline' />
            <Text
              variant='body2'
              style={{
                padding: 4,
                flexShrink: 1,
              }}>
              {t($ => $.places.filter.onlyOpen)}
            </Text>
            <FlexEnd>
              {/* key is a workaround for iOS 26 where the Switch animation does not update on first click */}
              <Switch key={`${currentlyOpenFilter}`} onValueChange={setTempCurrentlyOpen} value={tempCurrentlyOpen} />
            </FlexEnd>
          </StyledRow>
        </Section>
        <Section>
          <Row>
            <Text variant='h6'>{t($ => $.places.filter.categories)}</Text>
            <Text
              variant='body3'
              style={{
                alignSelf: 'flex-end',
                padding: 4,
              }}>
              {t($ => $.places.filter.alphabet)}
            </Text>
          </Row>
          <TileRow>
            {placeCategories.map(it => (
              <StyledToggleButton
                key={it.id}
                text={it.name}
                active={it.id === tempPlaceCategory?.id}
                onPress={() => setTempPlaceCategory(it.id === tempPlaceCategory?.id ? undefined : it)}
                icon={<StyledSvgUri uri={it.icon} active={it.id === tempPlaceCategory?.id} />}
              />
            ))}
          </TileRow>
        </Section>
        <Section style={{ marginBottom: 8 }}>
          <Button onPress={close} mode='contained' disabled={placesCount === 0}>
            {t($ => $.places.filter.show, { count: placesCount })}
          </Button>
        </Section>
      </Container>
    </Modal>
  )
}

export default PlaceFiltersModal
