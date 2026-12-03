import { fireEvent } from '@testing-library/react'
import { DateTime } from 'luxon'
import React from 'react'

import { RATING_NEGATIVE, RATING_POSITIVE } from 'shared'
import { ChatMessageModel } from 'shared/api'

import { renderWithRouterAndTheme } from '../../testing/render'
import ChatConversation from '../ChatConversation'

window.HTMLElement.prototype.scrollIntoView = jest.fn()
jest.useFakeTimers()

const retrySend = jest.fn()
const onSubmitFeedback = jest.fn()
const onCommentChanged = jest.fn()
const closeAlert = jest.fn()

const feedbackProps = {
  showFeedback: false,
  rating: null,
  comment: '',
  onCommentChanged,
  onSubmitFeedback,
  sendingStatus: 'idle',
  closeAlert,
} as const

const render = (
  messages: ChatMessageModel[],
  isTyping: boolean,
  props: Partial<typeof feedbackProps> | Record<string, unknown> = {},
) =>
  renderWithRouterAndTheme(
    <ChatConversation
      retrySend={retrySend}
      messages={messages}
      botTyping={isTyping}
      openUrl={jest.fn()}
      {...feedbackProps}
      {...props}
    />,
  )

describe('ChatConversation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const testMessages: ChatMessageModel[] = [
    new ChatMessageModel({
      id: 1,
      content: 'Informationen zu Ihrer Frage finden Sie auf folgenden Seiten:',
      created: DateTime.fromISO('2026-03-10T10:28:00.316Z'),
      userIsAuthor: true,
      automaticAnswer: false,
    }),
    new ChatMessageModel({
      id: 2,
      content:
        'Willkommen in der Integreat Chat Testumgebung auf Deutsch. Unser Team antwortet werktags, während unser Chatbot zusammenfassende Antworten aus verlinkten Artikeln liefert, die Sie zur Überprüfung wichtiger Informationen lesen sollten.',
      created: DateTime.fromISO('2026-03-10T10:28:01.316Z'),
      userIsAuthor: false,
      automaticAnswer: true,
    }),
    new ChatMessageModel({
      id: 3,
      content:
        '<b>Meine Frage lautet</b>, warum bei Integreat eigentlich alles gelb ist. <a rel="noopener" class="link-external" target="_blank" href="https://www.google.com" >Weitere Infos</a>',
      created: DateTime.fromISO('2026-03-10T10:28:02.316Z'),
      userIsAuthor: false,
      automaticAnswer: false,
    }),
    new ChatMessageModel({
      id: 4,
      content: 'Wie kann ich mein Deutsch verbessern?',
      created: DateTime.fromISO('2026-03-10T10:28:03.316Z'),
      userIsAuthor: true,
      automaticAnswer: false,
    }),
  ]
  const testMessages2: ChatMessageModel[] = [
    new ChatMessageModel({
      id: 1,
      content: 'Consultant Message 1',
      created: DateTime.fromISO('2026-03-10T10:28:04.316Z'),
      userIsAuthor: false,
      automaticAnswer: false,
    }),
    new ChatMessageModel({
      id: 2,
      content: 'Bot Message 1',
      created: DateTime.fromISO('2026-03-10T10:28:05.316Z'),
      userIsAuthor: false,
      automaticAnswer: true,
    }),
    new ChatMessageModel({
      id: 3,
      content: 'User Message 1',
      created: DateTime.fromISO('2026-03-10T10:28:06.316Z'),
      userIsAuthor: true,
      automaticAnswer: false,
    }),
    new ChatMessageModel({
      id: 4,
      content: 'Consultant Message 2',
      created: DateTime.fromISO('2026-03-10T10:28:07.316Z'),
      userIsAuthor: false,
      automaticAnswer: false,
    }),
    new ChatMessageModel({
      id: 5,
      content: 'Consultant Message 3',
      created: DateTime.fromISO('2026-03-10T10:28:08.316Z'),
      userIsAuthor: false,
      automaticAnswer: false,
    }),
    new ChatMessageModel({
      id: 6,
      content: 'Bot Message 2',
      created: DateTime.fromISO('2026-03-10T10:28:09.316Z'),
      userIsAuthor: false,
      automaticAnswer: true,
    }),
    new ChatMessageModel({
      id: 7,
      content: 'Bot Message 3',
      created: DateTime.fromISO('2026-03-10T10:28:10.316Z'),
      userIsAuthor: false,
      automaticAnswer: true,
    }),
  ]

  it('should display welcome text if conversation has not started', () => {
    const { getByText } = render([], false)
    expect(getByText('chat:description')).toBeTruthy()
  })

  it('should display typing indicator', () => {
    const { getByText, getByLabelText } = render(testMessages, true)
    expect(getByText(testMessages[0]!.content)).toBeTruthy()
    expect(getByText(testMessages[1]!.content)).toBeTruthy()
    expect(getByLabelText('chat:consultant')).toBeTruthy()
    expect(getByLabelText('chat:typing')).toBeTruthy()
  })

  it('should hide typing indicator if isTyping changes to false', () => {
    const botMessage = new ChatMessageModel({
      id: 20,
      content: 'Bot Message',
      created: DateTime.fromISO('2026-03-10T10:28:00.316Z'),
      userIsAuthor: false,
      automaticAnswer: true,
    })
    const { queryByLabelText, rerender } = render(testMessages, true)
    expect(queryByLabelText('chat:typing')).toBeTruthy()
    rerender(
      <ChatConversation
        retrySend={retrySend}
        messages={[...testMessages, botMessage]}
        botTyping={false}
        openUrl={jest.fn()}
        {...feedbackProps}
      />,
    )
    expect(queryByLabelText('chat:typing')).toBeNull()
  })

  it('should display icon after automaticAnswer or author changes', () => {
    const expectedResults = [
      { label: 'chat:consultant', text: 'Consultant Message 1', opacity: '1' },
      { label: 'chat:bot', text: 'Bot Message 1', opacity: '1' },
      { label: 'chat:consultant', text: 'Consultant Message 2', opacity: '1' },
      { label: 'chat:consultant', text: 'Consultant Message 3', opacity: '0' },
      { label: 'chat:bot', text: 'Bot Message 2', opacity: '1' },
      { label: 'chat:bot', text: 'Bot Message 3', opacity: '0' },
    ]

    const { getAllByLabelText } = render(testMessages2, false)
    const avatars = getAllByLabelText(/chat:.*/)

    expect(avatars).toHaveLength(6)

    avatars.forEach((avatar, index) => {
      const expected = expectedResults[index]!
      const parent = avatar.parentElement
      const grandparent = parent?.parentElement

      expect(avatar).toHaveAttribute('aria-label', expected.label)
      expect(avatar).toHaveStyle(`opacity: ${expected.opacity}`)
      expect(grandparent?.textContent).toMatch(expected.text)
    })
  })

  describe('feedback', () => {
    const positiveButtonName = 'feedback:chat.rating.positive'
    const negativeButtonName = 'feedback:chat.rating.negative'
    const commentPlaceholder = 'feedback:chat.placeholder'

    it('should not display feedback if showFeedback is false', () => {
      const { queryByRole } = render(testMessages2, false)
      expect(queryByRole('button', { name: positiveButtonName })).toBeNull()
      expect(queryByRole('button', { name: negativeButtonName })).toBeNull()
    })

    it('should send the rating right away when clicking a rating button', () => {
      const { getByRole } = render(testMessages2, false, { showFeedback: true })

      fireEvent.click(getByRole('button', { name: positiveButtonName }))
      expect(onSubmitFeedback).toHaveBeenCalledTimes(1)
      expect(onSubmitFeedback).toHaveBeenCalledWith(RATING_POSITIVE)

      fireEvent.click(getByRole('button', { name: negativeButtonName }))
      expect(onSubmitFeedback).toHaveBeenCalledTimes(2)
      expect(onSubmitFeedback).toHaveBeenLastCalledWith(RATING_NEGATIVE)
    })

    it('should only display the text field for a negative rating', () => {
      const { queryByPlaceholderText, rerender } = render(testMessages2, false, { showFeedback: true })
      expect(queryByPlaceholderText(commentPlaceholder)).toBeNull()

      rerender(
        <ChatConversation
          retrySend={retrySend}
          messages={testMessages2}
          botTyping={false}
          openUrl={jest.fn()}
          {...feedbackProps}
          showFeedback
          rating={RATING_POSITIVE}
        />,
      )
      expect(queryByPlaceholderText(commentPlaceholder)).toBeNull()

      rerender(
        <ChatConversation
          retrySend={retrySend}
          messages={testMessages2}
          botTyping={false}
          openUrl={jest.fn()}
          {...feedbackProps}
          showFeedback
          rating={RATING_NEGATIVE}
        />,
      )
      expect(queryByPlaceholderText(commentPlaceholder)).toBeTruthy()
    })

    it('should send the comment together with the negative rating', () => {
      const { getByRole } = render(testMessages2, false, {
        showFeedback: true,
        rating: RATING_NEGATIVE,
        comment: 'Test comment',
      })
      fireEvent.click(getByRole('button', { name: 'feedback:give' }))
      expect(onSubmitFeedback).toHaveBeenCalledWith(RATING_NEGATIVE, 'Test comment')
    })

    it('should not allow sending an empty comment', () => {
      const { getByRole } = render(testMessages2, false, {
        showFeedback: true,
        rating: RATING_NEGATIVE,
        comment: '   ',
      })
      expect(getByRole('button', { name: 'feedback:give' })).toBeDisabled()
    })

    it('should display the success alert after successfully sent feedback', () => {
      const { getByText, queryByRole } = render(testMessages2, false, { sendingStatus: 'successful' })

      expect(getByText('feedback:thanks.title')).toBeTruthy()
      expect(queryByRole('button', { name: positiveButtonName })).toBeNull()
    })

    it('should display an error alert if sending failed', () => {
      const { getByText } = render(testMessages2, false, { showFeedback: true, sendingStatus: 'failed' })
      expect(getByText('error:unknownError')).toBeTruthy()
    })
  })
})
