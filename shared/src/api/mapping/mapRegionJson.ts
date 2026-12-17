import LanguageModel from '../models/LanguageModel.ts'
import RegionModel from '../models/RegionModel.ts'
import { JsonRegionType, JsonLanguageType } from '../types.ts'

const stripSlashes = (path: string): string => {
  let code = path
  if (code.startsWith('/')) {
    code = code.substring(1)
  }

  if (code.endsWith('/')) {
    code = code.substring(0, code.length - 1)
  }

  return code
}

const mapLanguagesJson = (json: JsonLanguageType[]) =>
  json
    .map((language: JsonLanguageType) => new LanguageModel(language.code, language.native_name))
    .sort((lang1, lang2) => lang1.code.localeCompare(lang2.code))

const mapAliasesJson = (json: JsonRegionType['aliases']) =>
  json &&
  Object.fromEntries(
    Object.entries(json).map(([name, alias]) => [
      name,
      { longitude: alias.longitude, latitude: alias.latitude, postalCodes: alias.postal_codes },
    ]),
  )

const mapRegionJson = (json: JsonRegionType): RegionModel =>
  new RegionModel({
    name: json.name,
    code: stripSlashes(json.path),
    live: json.live,
    languages: mapLanguagesJson(json.languages),
    eventsEnabled: json.events,
    placesEnabled: json.pois,
    localNewsEnabled: json.push_notifications,
    externalNewsEnabled: json.external_news,
    sortingName: json.name_without_prefix,
    prefix: json.prefix,
    longitude: json.longitude,
    latitude: json.latitude,
    aliases: mapAliasesJson(json.aliases),
    postalCodes: json.postal_codes ?? [],
    boundingBox: [...json.bounding_box[0], ...json.bounding_box[1]],
    chatEnabled: json.is_chat_enabled,
    bescheidCheckEnabled: json.bescheidcheck,
    chatPrivacyPolicyUrl: json.zammad_privacy_policy,
  })

export default mapRegionJson
