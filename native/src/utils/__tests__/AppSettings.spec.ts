import appSettings, { settingsStorage } from '../AppSettings'

describe('AppSettings', () => {
  beforeEach(async () => {
    await settingsStorage.clear()
  })

  it('should load the stored theme', async () => {
    await appSettings.setSettings({ selectedTheme: 'dark' })
    expect(await appSettings.loadSettings()).toMatchObject({ selectedTheme: 'dark' })
  })

  it('should load the legacy contrast theme as dark theme', async () => {
    await settingsStorage.setItem('selectedTheme', JSON.stringify('contrast'))
    expect(await appSettings.loadSettings()).toMatchObject({ selectedTheme: 'dark' })
  })

  it('should fall back to the light theme for an unknown stored theme', async () => {
    await settingsStorage.setItem('selectedTheme', JSON.stringify('unknown'))
    expect(await appSettings.loadSettings()).toMatchObject({ selectedTheme: 'light' })
  })
})
