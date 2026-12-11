import { fireEvent, waitFor } from '@testing-library/react'
import { DateTime } from 'luxon'
import React from 'react'

import { ChatMessageModel, createSendChatMessageEndpoint, ChatMessagesReturn, SerializedChatMessage } from 'shared/api'
import { createRegion } from 'shared/testing'

import { CHAT_PRIVACY_POLICIES_STORAGE_KEY } from '../../hooks/useLocalStorage'
import { UseQueryFromEndpointReturn } from '../../hooks/useQueryFromEndpoint'
import { renderWithTheme } from '../../testing/render'
import { CHAT_FEEDBACK_SENT_STORAGE_KEY } from '../../utils/chat'
import Chat from '../Chat'

jest.mock(
  '../RemoteContent',
  () =>
    ({ html }: { html: string }) =>
      html,
)
jest.mock('shared/api', () => ({
  ...jest.requireActual('shared/api'),
  createSendChatMessageEndpoint: jest.fn(),
}))
window.HTMLElement.prototype.scrollIntoView = jest.fn()

const region = createRegion()
const chatId = 'test-chat-id'

const chatData = (override: Partial<ChatMessagesReturn> = {}): ChatMessagesReturn => ({
  messages: [],
  botTyping: false,
  ticketUrl: 'https://zammad.example.com/#ticket/zoom/1',
  ...override,
})

const mockResponse = (
  override: Partial<UseQueryFromEndpointReturn<ChatMessagesReturn>> = {},
): UseQueryFromEndpointReturn<ChatMessagesReturn> =>
  ({
    data: { messages: [], botTyping: false },
    error: null,
    isPending: false,
    setData: jest.fn(),
    ...override,
  }) as never

const mockSetUnsyncedMessages = jest.fn()

const render = (response = mockResponse(), serializedUnsyncedMessages: SerializedChatMessage[] = []) =>
  renderWithTheme(
    <Chat
      region={region}
      chatId={chatId}
      response={response}
      languageCode='de'
      serializedUnsyncedMessages={serializedUnsyncedMessages}
      setUnsyncedMessages={mockSetUnsyncedMessages}
      openUrl={jest.fn()}
    />,
  )

describe('Chat', () => {
  const sendMessage = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.setItem(CHAT_PRIVACY_POLICIES_STORAGE_KEY, JSON.stringify({ [region.code]: true }))
    sendMessage.mockResolvedValue({ data: { messages: [], botTyping: false }, error: null })
    jest.mocked(createSendChatMessageEndpoint).mockReturnValue({ request: sendMessage } as never)
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('should disable send button when no input is provided', () => {
    const { getByRole } = render()
    expect(getByRole('button', { name: 'common:actions.send' })).toBeDisabled()
  })

  it('should enable send button and submit message when text is provided', () => {
    const { getByRole, getByPlaceholderText } = render()
    const buttonSendMessage = getByRole('button', { name: 'common:actions.send' })

    const input = getByPlaceholderText('chat:askQuestion', { exact: false })
    fireEvent.change(input, { target: { value: 'Meine Nachricht' } })

    expect(buttonSendMessage).toBeEnabled()
    fireEvent.click(buttonSendMessage)

    expect(createSendChatMessageEndpoint).toHaveBeenCalledTimes(1)
  })

  it('should show error alert when response has an error', () => {
    const { getByText } = render(mockResponse({ error: new Error('api error') }))
    expect(getByText('error:unknownError')).toBeTruthy()
  })

  it('should disable send button when loading', () => {
    const { getByRole } = render(mockResponse({ isPending: true }))
    expect(getByRole('button', { name: 'common:actions.send' })).toBeDisabled()
  })

  describe('unsynced messages', () => {
    it('should render retry button for unsynced messages passed as props', () => {
      const unsyncedMessage = ChatMessageModel.unsyncedMessage('Meine Nachricht')

      const { getByLabelText } = render(mockResponse(), [unsyncedMessage])

      expect(getByLabelText('error:tryAgain')).toBeTruthy()
    })

    it('should call setUnsyncedMessages when send fails', async () => {
      sendMessage.mockRejectedValue(new Error('send failed'))

      const { getByRole, getByPlaceholderText } = render()

      const input = getByPlaceholderText('chat:askQuestion', { exact: false })
      fireEvent.change(input, { target: { value: 'Meine Nachricht' } })
      fireEvent.click(getByRole('button', { name: 'common:actions.send' }))

      await waitFor(() => expect(mockSetUnsyncedMessages).toHaveBeenCalledTimes(1))
    })

    it('should call setUnsyncedMessages to remove the message when retry succeeds', async () => {
      const unsyncedMessage = ChatMessageModel.unsyncedMessage('Meine Nachricht')

      const { getByLabelText } = render(mockResponse(), [unsyncedMessage])
      fireEvent.click(getByLabelText('error:tryAgain'))

      await waitFor(() => expect(mockSetUnsyncedMessages).toHaveBeenCalledWith([]))
    })

    it('should not call setUnsyncedMessages when retry fails', async () => {
      const unsyncedMessage = ChatMessageModel.unsyncedMessage('Meine Nachricht')
      sendMessage.mockRejectedValue(new Error('send failed'))

      const { getByLabelText } = render(mockResponse(), [unsyncedMessage])
      fireEvent.click(getByLabelText('error:tryAgain'))

      await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(1))
      expect(mockSetUnsyncedMessages).not.toHaveBeenCalled()
    })
  })

  describe('feedback', () => {
    const question = new ChatMessageModel({
      id: 1,
      content: 'Wie kann ich mein Deutsch verbessern?',
      created: DateTime.fromISO('2026-03-10T10:28:00.000Z'),
      userIsAuthor: true,
      automaticAnswer: false,
    })
    const answer = new ChatMessageModel({
      id: 2,
      content: 'Besuche einen Deutschkurs.',
      created: DateTime.fromISO('2026-03-10T10:28:05.000Z'),
      userIsAuthor: false,
      automaticAnswer: false,
    })

    const renderWithMessages = (messages: ChatMessageModel[], botTyping = false) =>
      render(mockResponse({ data: chatData({ messages, botTyping }) }))

    const setFeedbackSentAt = (timestamp: number) =>
      localStorage.setItem(CHAT_FEEDBACK_SENT_STORAGE_KEY, JSON.stringify({ [chatId]: timestamp }))

    const getFeedbackSentAt = (): number | undefined =>
      JSON.parse(localStorage.getItem(CHAT_FEEDBACK_SENT_STORAGE_KEY) ?? '{}')[chatId]

    const yesButton = { name: 'chat:feedback.yes' }
    const noButton = { name: 'chat:feedback.no' }
    const commentPlaceholder = 'chat:feedback.placeholder'

    it('should show feedback after an answer', () => {
      const { getByRole } = renderWithMessages([question, answer])
      expect(getByRole('button', yesButton)).toBeTruthy()
      expect(getByRole('button', noButton)).toBeTruthy()
    })

    it('should not show feedback without an answer', () => {
      const { queryByRole } = renderWithMessages([question])
      expect(queryByRole('button', yesButton)).toBeNull()
    })

    it('should not show feedback while the bot is typing', () => {
      const { queryByRole } = renderWithMessages([question, answer], true)
      expect(queryByRole('button', yesButton)).toBeNull()
    })

    it('should not show feedback if the answer was already rated', () => {
      setFeedbackSentAt(answer.created.toMillis())
      const { queryByRole } = renderWithMessages([question, answer])
      expect(queryByRole('button', yesButton)).toBeNull()
    })

    it('should show feedback again for an answer received after the last feedback', () => {
      setFeedbackSentAt(question.created.toMillis())
      const { getByRole } = renderWithMessages([question, answer])
      expect(getByRole('button', yesButton)).toBeTruthy()
    })

    it('should send a positive rating as internal note and show the success alert after', async () => {
      const { getByRole, findByText, queryByRole } = renderWithMessages([question, answer])

      fireEvent.click(getByRole('button', yesButton))

      expect(await findByText('feedback:thanks.title')).toBeTruthy()
      expect(sendMessage).toHaveBeenCalledTimes(1)
      expect(sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({ chatId, message: 'Feedback: positiv', internal: true }),
      )
      expect(queryByRole('button', yesButton)).toBeNull()
      expect(getFeedbackSentAt()).toBe(answer.created.toMillis())
    })

    it('should keep the feedback open with the text field after a negative rating', async () => {
      const { getByRole, findByPlaceholderText, queryByText } = renderWithMessages([question, answer])

      fireEvent.click(getByRole('button', noButton))

      expect(await findByPlaceholderText(commentPlaceholder)).toBeTruthy()
      await waitFor(() => expect(getFeedbackSentAt()).toBe(answer.created.toMillis()))
      expect(sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Feedback: negativ', internal: true }),
      )
      expect(queryByText('feedback:thanks.title')).toBeNull()
    })

    it('should send the comment as additional internal note', async () => {
      const { getByRole, findByPlaceholderText, findByText } = renderWithMessages([question, answer])

      fireEvent.click(getByRole('button', noButton))
      const textField = await findByPlaceholderText(commentPlaceholder)
      await waitFor(() => expect(textField).toBeEnabled())

      fireEvent.change(textField, { target: { value: 'Too long' } })
      fireEvent.click(getByRole('button', { name: 'feedback:give' }))

      expect(await findByText('feedback:thanks.title')).toBeTruthy()
      expect(sendMessage).toHaveBeenCalledTimes(2)
      expect(sendMessage).toHaveBeenLastCalledWith(
        expect.objectContaining({ message: 'Feedback: negativ\nKommentar: Too long', internal: true }),
      )
    })

    it('should show an error alert and keep the feedback if sending fails', async () => {
      sendMessage.mockRejectedValue(new Error('send failed'))
      const { getByRole, findByText } = renderWithMessages([question, answer])

      fireEvent.click(getByRole('button', yesButton))

      expect(await findByText('error:unknownError')).toBeTruthy()
      expect(getByRole('button', yesButton)).toBeTruthy()
      expect(getFeedbackSentAt()).toBeUndefined()
    })

    it('should hide the feedback without sending anything when closing it', () => {
      const { getByRole, queryByRole } = renderWithMessages([question, answer])

      fireEvent.click(getByRole('button', { name: 'common:actions.close' }))

      expect(queryByRole('button', yesButton)).toBeNull()
      expect(sendMessage).not.toHaveBeenCalled()
    })
  })

  describe('privacy policy', () => {
    beforeEach(() => {
      localStorage.clear()
    })

    it('should show privacy policy screen when not yet accepted', () => {
      const { getByText, queryByRole } = render()
      expect(getByText('common:privacy.title')).toBeTruthy()
      expect(queryByRole('button', { name: 'common:actions.send' })).toBeNull()
    })

    it('should show chat after accepting privacy policy', () => {
      const { getByText, getByRole } = render()
      expect(getByText('common:privacy.title')).toBeTruthy()

      fireEvent.click(getByRole('checkbox'))

      expect(getByRole('button', { name: 'common:actions.send' })).toBeTruthy()
    })
  })
})
