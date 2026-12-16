import { fireEvent } from '@testing-library/react'
import { DateTime } from 'luxon'
import React from 'react'

import { ChatMessageModel } from 'shared/api'
import { createChatMessage } from 'shared/testing'

import { renderWithTheme } from '../../testing/render'
import { CHAT_FEEDBACK_SENT_STORAGE_KEY } from '../../utils/chat'
import ChatFeedback from '../ChatFeedback'

const chatId = 'test-chat-id'
const sendNote = jest.fn()

const question = createChatMessage({
  id: 1,
  content: 'Wie kann ich mein Deutsch verbessern?',
  created: DateTime.fromISO('2026-03-10T10:28:00.000Z'),
  userIsAuthor: true,
})
const answer = createChatMessage({
  id: 2,
  content: '<div title="answer">Besuche einen Deutschkurs.</div>',
  created: DateTime.fromISO('2026-03-10T10:28:05.000Z'),
  userIsAuthor: false,
})

const render = ({
  lastMessage = answer,
  botTyping = false,
}: { lastMessage?: ChatMessageModel; botTyping?: boolean } = {}) =>
  renderWithTheme(<ChatFeedback chatId={chatId} lastMessage={lastMessage} botTyping={botTyping} sendNote={sendNote} />)

const getRatedAnswer = (): number | undefined =>
  JSON.parse(localStorage.getItem(CHAT_FEEDBACK_SENT_STORAGE_KEY) ?? '{}')[chatId]

const yesButton = { name: 'chat:feedback.yes' }
const noButton = { name: 'chat:feedback.no' }
const closeButton = { name: 'common:actions.close' }
const sendCommentButton = { name: 'feedback:give' }
const commentPlaceholder = 'chat:feedback.placeholder'
const thanksText = 'feedback:thanks.title'
const errorText = 'error:unknownError'

describe('ChatFeedback', () => {
  beforeEach(() => {
    sendNote.mockReset()
    sendNote.mockResolvedValue(undefined)
  })

  afterEach(() => {
    localStorage.clear()
    jest.useRealTimers()
  })

  it('should show the rating for an answer', () => {
    const { getByRole, queryByPlaceholderText } = render()

    expect(getByRole('button', yesButton)).toBeTruthy()
    expect(getByRole('button', noButton)).toBeTruthy()
    expect(queryByPlaceholderText(commentPlaceholder)).toBeNull()
  })

  it('should not show the rating if the last message is from the user', () => {
    const { queryByRole } = render({ lastMessage: question })
    expect(queryByRole('button', yesButton)).toBeNull()
  })

  it.each(['no-content', 'no-question'])('should not show the rating for %s messages', responseType => {
    const fallbackMessage = createChatMessage({
      id: 3,
      content: `<div title="${responseType}">Dazu habe ich leider keine Informationen.</div>`,
      created: DateTime.fromISO('2026-03-10T10:28:05.000Z'),
      userIsAuthor: false,
    })
    const { queryByRole } = render({ lastMessage: fallbackMessage })
    expect(queryByRole('button', yesButton)).toBeNull()
  })

  it('should not show the rating while the bot is typing', () => {
    const { queryByRole } = render({ botTyping: true })
    expect(queryByRole('button', yesButton)).toBeNull()
  })

  it('should send a positive rating as note and show the success alert', async () => {
    const { getByRole, findByText, queryByRole } = render()

    fireEvent.click(getByRole('button', yesButton))

    expect(await findByText(thanksText)).toBeTruthy()
    expect(sendNote).toHaveBeenCalledTimes(1)
    expect(sendNote).toHaveBeenCalledWith('Feedback: positiv')
    expect(queryByRole('button', yesButton)).toBeNull()
    expect(getRatedAnswer()).toBe(answer.created.toMillis())
  })

  it('should send a negative rating as note and keep the feedback open for a comment', async () => {
    const { getByRole, findByPlaceholderText, queryByText } = render()

    fireEvent.click(getByRole('button', noButton))

    expect(await findByPlaceholderText(commentPlaceholder)).toBeTruthy()
    expect(sendNote).toHaveBeenCalledTimes(1)
    expect(sendNote).toHaveBeenCalledWith('Feedback: negativ')
    expect(getByRole('button', noButton)).toHaveAttribute('aria-pressed', 'true')
    expect(queryByText(thanksText)).toBeNull()
    expect(getRatedAnswer()).toBe(answer.created.toMillis())
  })

  it('should disable the rating while sending', () => {
    sendNote.mockReturnValue(new Promise(() => {}))
    const { getByRole } = render()

    fireEvent.click(getByRole('button', yesButton))

    expect(getByRole('button', yesButton)).toBeDisabled()
    expect(getByRole('button', noButton)).toBeDisabled()
  })

  it('should send the new rating if the user toggles a negative rating', async () => {
    const { getByRole, findByPlaceholderText, findByText, queryByPlaceholderText } = render()

    fireEvent.click(getByRole('button', noButton))
    await findByPlaceholderText(commentPlaceholder)
    fireEvent.click(getByRole('button', yesButton))

    expect(await findByText(thanksText)).toBeTruthy()
    expect(sendNote).toHaveBeenCalledTimes(2)
    expect(sendNote).toHaveBeenLastCalledWith('Feedback: positiv')
    expect(queryByPlaceholderText(commentPlaceholder)).toBeNull()
  })

  it('should show an error alert and keep the rating open if sending fails', async () => {
    sendNote.mockRejectedValue(new Error('send failed'))
    const { getByRole, findByText } = render()

    fireEvent.click(getByRole('button', yesButton))

    expect(await findByText(errorText)).toBeTruthy()
    expect(getByRole('button', yesButton)).toBeEnabled()
    expect(getByRole('button', yesButton)).toHaveAttribute('aria-pressed', 'false')
    expect(getRatedAnswer()).toBeUndefined()
  })

  it('should allow sending the same rating again after sending failed', async () => {
    sendNote.mockRejectedValueOnce(new Error('send failed'))
    const { getByRole, findByText } = render()

    fireEvent.click(getByRole('button', yesButton))
    await findByText(errorText)
    fireEvent.click(getByRole('button', yesButton))

    expect(await findByText(thanksText)).toBeTruthy()
    expect(sendNote).toHaveBeenCalledTimes(2)
    expect(getRatedAnswer()).toBe(answer.created.toMillis())
  })

  it('should send the trimmed comment as separate note and show the success alert', async () => {
    const { getByRole, findByPlaceholderText, findByText, queryByPlaceholderText, queryByRole } = render()

    fireEvent.click(getByRole('button', noButton))
    const textField = await findByPlaceholderText(commentPlaceholder)

    fireEvent.change(textField, { target: { value: '  Too long  ' } })
    fireEvent.click(getByRole('button', sendCommentButton))

    expect(await findByText(thanksText)).toBeTruthy()
    expect(sendNote).toHaveBeenCalledTimes(2)
    expect(sendNote).toHaveBeenNthCalledWith(1, 'Feedback: negativ')
    expect(sendNote).toHaveBeenNthCalledWith(2, 'Kommentar: Too long')
    expect(queryByPlaceholderText(commentPlaceholder)).toBeNull()
    expect(queryByRole('button', yesButton)).toBeNull()
  })

  it('should keep the comment if sending it fails', async () => {
    const { getByRole, getByPlaceholderText, findByPlaceholderText, findByText, queryByText } = render()

    fireEvent.click(getByRole('button', noButton))
    const textField = await findByPlaceholderText(commentPlaceholder)
    sendNote.mockRejectedValueOnce(new Error('send failed'))

    fireEvent.change(textField, { target: { value: 'Too long' } })
    fireEvent.click(getByRole('button', sendCommentButton))

    expect(await findByText(errorText)).toBeTruthy()
    expect(getByPlaceholderText(commentPlaceholder)).toHaveValue('Too long')
    expect(getByRole('button', sendCommentButton)).toBeEnabled()
    expect(queryByText(thanksText)).toBeNull()
  })

  it('should hide the feedback without sending anything when closing it', () => {
    const { getByRole, queryByRole } = render()

    fireEvent.click(getByRole('button', closeButton))

    expect(queryByRole('button', yesButton)).toBeNull()
    expect(sendNote).not.toHaveBeenCalled()
    expect(getRatedAnswer()).toBeUndefined()
  })
})
