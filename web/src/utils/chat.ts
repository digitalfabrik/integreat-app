import { Rating, RATING_POSITIVE } from 'shared'

const CHAT_ID_STORAGE_KEY = 'Chat-Device-Id'
const CHAT_SEEN_MESSAGE_COUNT_STORAGE_KEY = 'Chat-Seen-Message-Count'
export const CHAT_FEEDBACK_SENT_STORAGE_KEY = 'Chat-Feedback-Sent'

export const chatIdKey = (regionCode: string): string => `${CHAT_ID_STORAGE_KEY}-${regionCode}`

export const chatSeenMessagesKey = (regionCode: string): string =>
  `${CHAT_SEEN_MESSAGE_COUNT_STORAGE_KEY}-${regionCode}`

// Feedback is sent as internal notes, which are only visible to the consultants in Zammad
export const createChatRatingNote = (rating: Rating): string =>
  `Feedback: ${rating === RATING_POSITIVE ? 'positiv' : 'negativ'}`

export const createChatCommentNote = (comment: string): string => `Kommentar: ${comment.trim()}`
