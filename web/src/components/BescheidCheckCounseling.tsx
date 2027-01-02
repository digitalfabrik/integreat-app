import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import MuiLink from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import React, { ReactElement } from 'react'
import { Trans, useTranslation } from 'react-i18next'

import useCounseling, { CounselingState } from '../hooks/useCounseling'
import useLocalStorage, { COUNSELING_PROFILE_STORAGE_KEY } from '../hooks/useLocalStorage'
import { CounselingProfile } from './BescheidCheckCounselingProfile'
import RemoteContent from './RemoteContent'
import OutlinedAccordion from './base/OutlinedAccordion'

type CounselingContentProps = {
  state: CounselingState
}

const CounselingContent = ({ state }: CounselingContentProps): ReactElement => {
  const { t } = useTranslation()

  if (state.status === 'error') {
    return (
      <Alert
        severity='error'
        action={
          <Button color='inherit' size='small' onClick={state.retry}>
            {t($ => $.error.tryAgain)}
          </Button>
        }>
        {t($ => $.error.unknownError)}
      </Alert>
    )
  }

  const { counselingName, answer } = state.result

  return (
    <Stack sx={{ gap: 2 }}>
      <Stack direction='row' sx={{ gap: 1 }}>
        <Typography variant='h6' component='h3' color='success'>
          {t($ => $.bescheidCheck.counselingProfile.counselingOptions.generallyRecommended)}
        </Typography>
        <Typography variant='h6' component='p'>
          {counselingName}
        </Typography>
      </Stack>
      {answer?.answerFound && <RemoteContent html={answer.answer} />}
    </Stack>
  )
}

type BescheidCheckCounselingProps = {
  bescheidType: string
  targetLanguage: string
  editProfile: () => void
}

const BescheidCheckCounseling = ({
  bescheidType,
  targetLanguage,
  editProfile,
}: BescheidCheckCounselingProps): ReactElement => {
  const { t } = useTranslation()
  const [profile] = useLocalStorage<CounselingProfile>({
    key: COUNSELING_PROFILE_STORAGE_KEY,
    initialValue: {},
  })
  const counseling = useCounseling(bescheidType, targetLanguage, profile)

  return (
    <OutlinedAccordion
      id='bescheid-check-counseling'
      title={t($ => $.bescheidCheck.counselingProfile.counselingOptions.title)}
      defaultExpanded>
      {counseling && profile.regionCode && (
        <Stack sx={{ gap: 2 }}>
          <Typography variant='body2'>
            <Trans
              ns='bescheidCheck'
              i18nKey={$ => $.bescheidCheck.counselingProfile.counselingOptions.referralToForm}
              components={{
                Link: (
                  <MuiLink component='button' type='button' onClick={editProfile} sx={{ verticalAlign: 'baseline' }} />
                ),
              }}
            />
          </Typography>
          <CounselingContent state={counseling} />
        </Stack>
      )}
    </OutlinedAccordion>
  )
}

export default BescheidCheckCounseling
