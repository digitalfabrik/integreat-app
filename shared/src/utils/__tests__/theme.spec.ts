import { parseTheme } from '../theme.ts'

describe('parseTheme', () => {
  it('should return valid themes unchanged', () => {
    expect(parseTheme('light')).toBe('light')
    expect(parseTheme('dark')).toBe('dark')
  })

  it('should map the legacy contrast theme to the dark theme', () => {
    expect(parseTheme('contrast')).toBe('dark')
  })

  it('should return undefined for unknown values', () => {
    expect(parseTheme('blue')).toBeUndefined()
    expect(parseTheme(null)).toBeUndefined()
  })
})
