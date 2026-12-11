import { Rating, RATING_POSITIVE } from 'shared'

const CHAT_ID_STORAGE_KEY = 'Chat-Device-Id'
const CHAT_SEEN_MESSAGE_COUNT_STORAGE_KEY = 'Chat-Seen-Message-Count'
export const CHAT_FEEDBACK_SENT_STORAGE_KEY = 'Chat-Feedback-Sent'

export const chatIdKey = (regionCode: string): string => `${CHAT_ID_STORAGE_KEY}-${regionCode}`

export const chatSeenMessagesKey = (regionCode: string): string =>
  `${CHAT_SEEN_MESSAGE_COUNT_STORAGE_KEY}-${regionCode}`

// Internal note for the consultants in Zammad, not visible to the user
export const createChatFeedbackNote = (rating: Rating, comment = ''): string => {
  const ratingLine = `Feedback: ${rating === RATING_POSITIVE ? 'positiv' : 'negativ'}`
  const trimmedComment = comment.trim()
  return trimmedComment.length > 0 ? `${ratingLine}\nKommentar: ${trimmedComment}` : ratingLine
}

export default createChatFeedbackNote
