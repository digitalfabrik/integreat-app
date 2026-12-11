import { API_VERSION } from '../../constants/index.ts'
import createSendChatMessageEndpoint from '../createSendChatMessageEndpoint.ts'

describe('createSendChatMessageEndpoint', () => {
  const baseUrl = 'https://example.com'
  const params = {
    regionCode: 'augsburg',
    languageCode: 'fa',
    chatId: '23123-dsasd1-2dsa12',
    message: 'Ich habe eine Frage',
  }
  const endpoint = createSendChatMessageEndpoint(baseUrl)

  const mapParamsToBody = (bodyParams: Parameters<NonNullable<typeof endpoint.mapParamsToBody>>[0]) => {
    if (!endpoint.mapParamsToBody) {
      throw new Error('Chat Session Check for Typescript failed - Check your test')
    }
    return endpoint.mapParamsToBody(bodyParams)
  }

  it('should map params to url', () => {
    expect(endpoint.mapParamsToUrl(params)).toBe(
      `${baseUrl}/api/${API_VERSION}/${params.regionCode}/${params.languageCode}/chat/${params.chatId}/`,
    )
  })

  it('should map the params to the body', () => {
    const formData = new FormData()
    formData.append('message', params.message)
    expect(endpoint.mapParamsToBody).not.toBeNull()
    expect(endpoint.mapParamsToBody).toBeDefined()
    expect(mapParamsToBody(params)).toEqual(formData)
  })

  it('should mark internal notes in the body', () => {
    const formData = new FormData()
    formData.append('message', params.message)
    formData.append('internal', 'true')
    expect(mapParamsToBody({ ...params, internal: true })).toEqual(formData)
  })

  it('should not mark normal messages as internal', () => {
    const formData = new FormData()
    formData.append('message', params.message)
    expect(mapParamsToBody({ ...params, internal: false })).toEqual(formData)
  })
})
