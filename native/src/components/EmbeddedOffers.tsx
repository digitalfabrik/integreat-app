import React, { ReactElement } from 'react'
import styled from 'styled-components/native'

import { CATEGORIES_ROUTE, MALTE_HELP_FORM_OFFER_ALIAS, SPRUNGBRETT_OFFER_ALIAS } from 'shared'
import { CategoryModel } from 'shared/api'

import urlFromRouteInformation from '../utils/url'
import MalteHelpFormOffer from './MalteHelpFormOffer'
import SprungbrettOffer from './SprungbrettOffer'

const Container = styled.View<{ withMargin: boolean }>(({ withMargin }) => ({
  ...(withMargin ? { marginTop: 32 } : {}),
}))

type EmbeddedOffersProps = {
  category: CategoryModel
  regionCode: string
  languageCode: string
  goBack: () => void
}

const EmbeddedOffer = ({ category, regionCode, languageCode, goBack }: EmbeddedOffersProps): ReactElement | null => {
  const offer = category.embeddedOffers[0]
  switch (offer?.alias) {
    case SPRUNGBRETT_OFFER_ALIAS:
      return <SprungbrettOffer sprungbrettOffer={offer} languageCode={languageCode} />
    case MALTE_HELP_FORM_OFFER_ALIAS: {
      const url = urlFromRouteInformation({
        route: CATEGORIES_ROUTE,
        languageCode,
        regionCode,
        regionContentPath: category.path,
      })
      return (
        <MalteHelpFormOffer
          categoryPageTitle={category.title}
          url={url}
          malteHelpFormOffer={offer}
          regionCode={regionCode}
          onSubmit={goBack}
        />
      )
    }
    default:
      return null
  }
}

const EmbeddedOffers = (embeddedOfferProps: EmbeddedOffersProps): ReactElement | null => {
  const { category } = embeddedOfferProps
  return (
    <Container withMargin={!!category.content}>
      <EmbeddedOffer {...embeddedOfferProps} />
    </Container>
  )
}

export default EmbeddedOffers
