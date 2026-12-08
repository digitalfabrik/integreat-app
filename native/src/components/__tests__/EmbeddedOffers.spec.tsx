import React from 'react'

import { MALTE_HELP_FORM_OFFER_ALIAS, SPRUNGBRETT_OFFER_ALIAS } from 'shared'
import { CategoryModel, OfferModel } from 'shared/api'
import { createCategory, createOffer } from 'shared/testing'

import render from '../../testing/render'
import EmbeddedOffers from '../EmbeddedOffers'

jest.mock('../SprungbrettOffer', () => ({ sprungbrettOffer }: { sprungbrettOffer: OfferModel }) => {
  const { Text } = require('react-native-paper')
  return <Text>This is the Sprungbrett offer called {sprungbrettOffer.title}</Text>
})

jest.mock('../MalteHelpFormOffer', () => ({ malteHelpFormOffer }: { malteHelpFormOffer: OfferModel }) => {
  const { Text } = require('react-native-paper')
  return <Text>This is the Malte help form called {malteHelpFormOffer.title}</Text>
})

describe('EmbeddedOffers', () => {
  const createCategoryWithOffer = (offer: OfferModel) => createCategory({ embeddedOffers: [offer] })

  const renderEmbeddedOffers = (category: CategoryModel) =>
    render(<EmbeddedOffers category={category} regionCode='augsburg' languageCode='de' goBack={() => undefined} />)

  it('should render a Sprungbrett offer correctly', async () => {
    const offer = createOffer({ alias: SPRUNGBRETT_OFFER_ALIAS, title: 'Offer 1' })
    const category = createCategoryWithOffer(offer)
    const { queryByText } = await renderEmbeddedOffers(category)

    expect(queryByText('This is the Sprungbrett offer called Offer 1')).toBeTruthy()
    expect(queryByText('This is the Malte help form called Offer 1')).toBeNull()
  })

  it('should render a Malte help form correctly', async () => {
    const offer = createOffer({ alias: MALTE_HELP_FORM_OFFER_ALIAS, title: 'Offer 2' })
    const category = createCategoryWithOffer(offer)
    const { queryByText } = await renderEmbeddedOffers(category)

    expect(queryByText('This is the Malte help form called Offer 2')).toBeTruthy()
    expect(queryByText('This is the Sprungbrett offer called Offer 2')).toBeNull()
  })
})
