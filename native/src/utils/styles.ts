import { CSSObject, DefaultTheme } from 'styled-components/native'

// styled-components/native serializes style objects to CSS: nested values must be CSS strings and numeric elevation and shadowOpacity would get a px unit
export const elevatedStyle = (theme: DefaultTheme): CSSObject => ({
  shadowColor: theme.colors.onSurface,
  shadowOffset: '0 2px',
  shadowOpacity: '0.2',
  shadowRadius: 3,
  elevation: '5',
})
