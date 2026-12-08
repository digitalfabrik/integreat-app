import CommentIcon from '@mui/icons-material/CommentOutlined'
import React, { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'

import { FEEDBACK_QUERY_KEY } from 'shared'

import useQueryParam from '../hooks/useQueryParam'
import MenuItem from './MenuItem'

const FeedbackMenuItem = ({ closeMenu }: { closeMenu: () => void }): ReactElement => {
  const [_, setFeedbackQueryParam] = useQueryParam(FEEDBACK_QUERY_KEY)
  const { t } = useTranslation()

  return (
    <MenuItem
      text={t($ => $.feedback.title)}
      icon={<CommentIcon fontSize='small' />}
      onClick={() => setFeedbackQueryParam(true)}
      closeMenu={closeMenu}
    />
  )
}

export default FeedbackMenuItem
