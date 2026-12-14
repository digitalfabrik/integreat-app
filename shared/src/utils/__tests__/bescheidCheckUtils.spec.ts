/**
 * @jest-environment node
 */
import { countPages, hasExtension, isPdf } from '../bescheidCheckUtils.ts'

describe('bescheidCheckUtils', () => {
  it('should check the extension case-insensitively', () => {
    expect(hasExtension('Scan.HEIC', ['.jpg', '.heic'])).toBe(true)
    expect(hasExtension('scan.heic.txt', ['.heic'])).toBe(false)
    expect(isPdf('Bescheid.PDF')).toBe(true)
    expect(isPdf('photo.jpg')).toBe(false)
  })

  it('should count the pages of a pdf', async () => {
    const pdf = new File(['%PDF /Type /Pages /Kids [3 0 R 4 0 R] /Type /Page /Type/Page'], 'letter.pdf')

    expect(await countPages(pdf)).toBe(2)
  })

  it('should count no pages if they are not readable', async () => {
    expect(await countPages(new File(['%PDF /Type /ObjStm'], 'compressed.pdf'))).toBe(0)
  })

  it('should count one page per image', async () => {
    expect(await countPages(new File(['photo'], 'photo.jpg'))).toBe(1)
  })
})
