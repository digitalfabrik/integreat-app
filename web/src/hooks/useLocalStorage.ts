import { useCallback, useState } from 'react'

import { captureError } from '../utils/sentry'

export const CHAT_PRIVACY_POLICIES_STORAGE_KEY = 'Chat-Privacy-Policies'
export const CHAT_UNSYNCED_MESSAGES_STORAGE_KEY = 'Chat-Unsynced-Messages'
export const CHAT_HIGHLIGHT_POPUP_VISIBLE_STORAGE_KEY = 'Chat-Highlight-Popup-Visible'

export const EVENTS_VISITED_IDS_STORAGE_KEY = 'Events-Visited-Ids'
export const NEWS_VISITED_IDS_STORAGE_KEY = 'News-Visited-Ids'
export const TOUR_VISIBLE_STORAGE_KEY = 'Tour-Visible'
export const EXTERNAL_SOURCES_STORAGE_KEY = 'Opt-In-External-Sources'
export const APP_BANNER_HIDDEN_EXPIRATION_DATE_STORAGE_KEY = 'App-Banner-Hidden'
export const THEME_STORAGE_KEY = 'theme'
export const COUNSELING_PROFILE_STORAGE_KEY = 'Counseling-Profile'
export const SEARCH_HISTORY_STORAGE_KEY = 'Search-History'

type UseLocalStorageProps<T> = {
  key: string
  initialValue: T
  isSessionStorage?: boolean
}

export type UpdateLocalStorage<T> = (newValue: T | ((oldValue: T) => T)) => void
type UseLocalStorageReturn<T> = [value: T, updateLocalStorageItem: UpdateLocalStorage<T>]

const useLocalStorage = <T>({
  key,
  initialValue,
  isSessionStorage = false,
}: UseLocalStorageProps<T>): UseLocalStorageReturn<T> => {
  const storage = isSessionStorage ? sessionStorage : localStorage

  const [value, setValue] = useState<T>(() => {
    try {
      const storageItem = storage.getItem(key)
      if (storageItem) {
        return JSON.parse(storageItem)
      }
      storage.setItem(key, JSON.stringify(initialValue))
    } catch (e) {
      // Prevent the following error crashing the app if the browser blocks access to local storage (see #2924)
      // SecurityError: Failed to read the 'localStorage' property from 'Window': Access is denied for this document.
      const accessDenied = e instanceof Error && e.message.includes('Access is denied for this document')
      if (!accessDenied) {
        captureError(e)
      }
    }
    return initialValue
  })

  const updateLocalStorageItem = useCallback(
    (newValue: T | ((oldValue: T) => T)) => {
      setValue(oldValue => {
        const resolvedNewValue = typeof newValue === 'function' ? (newValue as (oldValue: T) => T)(oldValue) : newValue
        try {
          storage.setItem(key, JSON.stringify(resolvedNewValue))
        } catch (e) {
          // Prevent the following error crashing the app if the browser blocks access to local storage (see #2924)
          // SecurityError: Failed to read the 'localStorage' property from 'Window': Access is denied for this document.
          const accessDenied = e instanceof Error && e.message.includes('Access is denied for this document')
          if (!accessDenied) {
            captureError(e)
          }
        }
        return resolvedNewValue
      })
    },
    [storage, key],
  )

  return [value, updateLocalStorageItem]
}

export default useLocalStorage
