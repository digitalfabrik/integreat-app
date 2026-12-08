import { THEME_DARK, THEME_LIGHT, ThemeType } from '../constants/index.ts'

const LEGACY_THEME_DARK = 'contrast'

export const parseTheme = (value: unknown): ThemeType | undefined => {
  if (value === THEME_LIGHT) {
    return THEME_LIGHT
  }
  if (value === THEME_DARK || value === LEGACY_THEME_DARK) {
    return THEME_DARK
  }
  return undefined
}
