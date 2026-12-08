import TileModel from '../../models/TileModel.ts'
import { createCategory, createOffer } from '../../testing/index.ts'
import { getCategoryTiles } from '../categories.ts'
import { addSubdomain, getGenericLanguageCode, getSlugFromPath, safeParseInt, segmentText } from '../index.ts'

describe('getSlugFromPath', () => {
  it('should return last path segment', () => {
    expect(getSlugFromPath('')).toBe('')
    expect(getSlugFromPath('https://example.com/path/to/whatever/last')).toBe('last')
    expect(getSlugFromPath('/example/path/to/whatever/last')).toBe('last')
  })
})

describe('safeParseInt', () => {
  it('should safely parse', () => {
    expect(safeParseInt(null)).toBeUndefined()
    expect(safeParseInt(undefined)).toBeUndefined()
    expect(safeParseInt(NaN)).toBeUndefined()
    expect(safeParseInt('')).toBeUndefined()
    expect(safeParseInt('asdf123')).toBeUndefined()
    expect(safeParseInt(1234)).toBe(1234)
    expect(safeParseInt('5678')).toBe(5678)
    expect(safeParseInt(0)).toBe(0)
    expect(safeParseInt('0')).toBe(0)
    expect(safeParseInt('-9000')).toBe(-9000)
  })
})
describe('addSubdomain', () => {
  it('should add subdomain', () => {
    expect(() => addSubdomain({ url: '', subdomain: 'test' })).toThrow()
    expect(addSubdomain({ url: 'https://example.com/test', subdomain: '' })).toBe('https://example.com/test')
    expect(addSubdomain({ url: 'https://example.com/test', subdomain: 'subdomain' })).toBe(
      'https://subdomain.example.com/test',
    )
    expect(addSubdomain({ url: 'https://first.example.com/test', subdomain: 'subdomain' })).toBe(
      'https://subdomain.first.example.com/test',
    )
  })
})

describe('getCategoryTiles', () => {
  const category0 = createCategory({ id: 0, thumbnail: 'thumbnail-0' })
  const category1 = createCategory({ id: 1, thumbnail: 'thumbnail-1' })
  const categories = [category0, category1]

  const offerCategory = (offer: { alias: string; path: string }) =>
    createCategory({ id: 2, thumbnail: 'my thumbnail', embeddedOffers: [createOffer(offer)] })

  it('should get category tiles', () => {
    expect(getCategoryTiles({ categories, regionCode: 'soest' })).toEqual([
      new TileModel({
        title: category0.title,
        path: category0.path,
        thumbnail: category0.thumbnail,
        isExternalUrl: false,
      }),
      new TileModel({
        title: category1.title,
        path: category1.path,
        thumbnail: category1.thumbnail,
        isExternalUrl: false,
      }),
    ])
  })

  it('should correctly map appointment booking offer', () => {
    const appointmentBookingOffer = offerCategory({ alias: 'terminbuchung', path: 'https://termine.malteapp.de/' })
    const categories = [appointmentBookingOffer, category0]

    expect(getCategoryTiles({ categories, regionCode: 'soest' })).toEqual([
      new TileModel({
        title: appointmentBookingOffer.title,
        path: 'https://soest.termine.malteapp.de/',
        thumbnail: appointmentBookingOffer.thumbnail,
        isExternalUrl: true,
      }),
      new TileModel({
        title: category0.title,
        path: category0.path,
        thumbnail: category0.thumbnail,
        isExternalUrl: false,
      }),
    ])
  })

  it('should correctly map internal and external offers', () => {
    const internalOfferCategory = offerCategory({
      alias: 'sprungbrett',
      path: 'https://web.integreat-app.de/proxy/sprungbrett/app-search-internships?location=augsburg',
    })
    const externalOfferCategory = offerCategory({ alias: 'external', path: 'https://example.com/external-offer' })
    const categories = [internalOfferCategory, externalOfferCategory]

    expect(getCategoryTiles({ categories, regionCode: 'soest' })).toEqual([
      new TileModel({
        title: internalOfferCategory.title,
        path: internalOfferCategory.path,
        thumbnail: internalOfferCategory.thumbnail,
        isExternalUrl: false,
      }),
      new TileModel({
        title: externalOfferCategory.title,
        path: externalOfferCategory.embeddedOffers[0]!.path,
        thumbnail: externalOfferCategory.thumbnail,
        isExternalUrl: true,
      }),
    ])
  })
})

describe('segmentText', () => {
  it('should filter out empty sentences', () => {
    expect(
      segmentText(
        'Dann könnte Ihnen eine geschulte Person helfen und das Gespräch übersetzen. \n \nKinder oder andere Familien-Mitglieder sind nicht immer passende Personen, wenn Sie eine Übersetzung brauchen.',
        { languageCode: 'de' },
      ),
    ).toEqual([
      'Dann könnte Ihnen eine geschulte Person helfen und das Gespräch übersetzen.',
      'Kinder oder andere Familien-Mitglieder sind nicht immer passende Personen, wenn Sie eine Übersetzung brauchen.',
    ])
  })
})

describe('getGenericLanguageCode', () => {
  it('should return correct generic language code', () => {
    expect(getGenericLanguageCode('de')).toBe('de')
    expect(getGenericLanguageCode('en')).toBe('en')
    expect(getGenericLanguageCode('de-si')).toBe('de')
    expect(getGenericLanguageCode('fr-FR')).toBe('fr')
  })
})
