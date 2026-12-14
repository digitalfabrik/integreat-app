import { useState } from 'react'

import { SendingStatusType } from '../../../constants/index.ts'
import createFeedbackEndpoint, { ParamsType } from '../createFeedbackEndpoint.ts'

type UseSendFeedbackReturn = {
  sendingStatus: SendingStatusType
  setSendingStatus: (sendingStatus: SendingStatusType) => void
  sendFeedback: (params: ParamsType) => Promise<boolean>
}

const useSendFeedback = (
  baseUrl: string | (() => Promise<string>),
  captureError: (error: unknown) => void,
): UseSendFeedbackReturn => {
  const [sendingStatus, setSendingStatus] = useState<SendingStatusType>('idle')

  const sendFeedback = async (params: ParamsType): Promise<boolean> => {
    setSendingStatus('sending')
    try {
      const apiUrl = typeof baseUrl === 'string' ? baseUrl : await baseUrl()
      await createFeedbackEndpoint(apiUrl).request(params)
      setSendingStatus('successful')
      return true
    } catch (error) {
      captureError(error)
      setSendingStatus('failed')
      return false
    }
  }

  return { sendingStatus, setSendingStatus, sendFeedback }
}

export default useSendFeedback
