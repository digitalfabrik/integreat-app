import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CheckIcon from '@mui/icons-material/Check'
import DownloadIcon from '@mui/icons-material/Download'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined'
import PriorityHighIcon from '@mui/icons-material/PriorityHigh'
import RefreshIcon from '@mui/icons-material/Refresh'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Step from '@mui/material/Step'
import StepContent from '@mui/material/StepContent'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import Typography from '@mui/material/Typography'
import React, { ReactElement } from 'react'
import { Trans, useTranslation } from 'react-i18next'

import { ACCEPTED_FILE_EXTENSION_NAMES, bescheidCheckName, formatDate, UNSUPPORTED_BESCHEID_TYPE } from 'shared'
import { BescheidCheckResult as AnalysisResult } from 'shared/api'

import RemoteContent from './RemoteContent'
import StatusBox from './base/StatusBox'
import StatusChip from './base/StatusChip'

const NOT_RECOGNIZED_STEPS = ['tryAgain', 'counseling', 'keepBescheid'] as const

type BescheidCheckResultProps = {
  result: AnalysisResult
  startNewAnalysis: () => void
}

const BescheidCheckResult = ({ result, startNewAnalysis }: BescheidCheckResultProps): ReactElement => {
  const { classification, topic, actionRequired, deadline, explanation } = result
  const recognized = classification.type !== UNSUPPORTED_BESCHEID_TYPE
  const { t, i18n } = useTranslation()

  const actions = (
    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, justifyContent: 'flex-end', displayPrint: 'none' }}>
      <Button variant='contained' startIcon={<RefreshIcon />} onClick={startNewAnalysis}>
        {t($ => $.bescheidCheck.progress.startNewAnalysis)}
      </Button>
      <Button variant='outlined' startIcon={<DownloadIcon />} onClick={() => window.print()}>
        {t($ => $.categories.pdf.create)}
      </Button>
    </Stack>
  )

  if (recognized) {
    const title = explanation?.title ?? topic
    const deadlineLabel = deadline?.date
      ? t($ => $.bescheidCheck.result.deadlineUntil, {
          date: formatDate(deadline.date, { locale: i18n.language, showYear: true }),
        })
      : t($ => $.bescheidCheck.result.deadline)

    return (
      <Stack sx={{ gap: 3 }}>
        <Typography variant='h4' component='h2'>
          {t($ => $.bescheidCheck.result.title)}
        </Typography>
        <StatusBox error={false}>
          <Stack direction='row' sx={{ gap: 1, flexWrap: 'wrap' }}>
            <StatusChip
              size='small'
              color='success'
              icon={<CheckIcon />}
              label={t($ => $.bescheidCheck.result.documentTypeRecognized)}
            />
            {actionRequired && (
              <StatusChip
                size='small'
                color='warning'
                icon={<PriorityHighIcon />}
                label={t($ => $.bescheidCheck.result.actionRequired)}
              />
            )}
            {deadline && <StatusChip size='small' color='error' icon={<AccessTimeIcon />} label={deadlineLabel} />}
          </Stack>
          <Stack sx={{ gap: 0.5 }}>
            {title && (
              <Typography variant='h4' component='h3'>
                {title}
              </Typography>
            )}
            <Typography variant='body2'>{t($ => $.bescheidCheck.result.description)}</Typography>
          </Stack>
        </StatusBox>
        {explanation && <RemoteContent html={explanation.content} />}
        <Alert severity='info'>
          <Trans ns='bescheidCheck' i18nKey={$ => $.bescheidCheck.disclaimer} values={{ name: bescheidCheckName }} />
        </Alert>
        {actions}
      </Stack>
    )
  }

  return (
    <Stack sx={{ gap: 3 }}>
      <StatusBox error>
        <StatusChip
          size='small'
          color='error'
          icon={<ErrorOutlineIcon />}
          label={t($ => $.bescheidCheck.result.analysisFailed)}
          sx={{ alignSelf: 'flex-start' }}
        />
        <Stack sx={{ gap: 0.5 }}>
          <Typography variant='h4' component='h3'>
            {t($ => $.bescheidCheck.result.notRecognized.title)}
          </Typography>
          <Typography variant='body2'>
            {t($ => $.bescheidCheck.result.notRecognized.description, { name: bescheidCheckName })}
          </Typography>
        </Stack>
      </StatusBox>
      {explanation ? (
        <RemoteContent html={explanation.content} />
      ) : (
        <Stack sx={{ gap: 2 }}>
          <Typography variant='h4' component='h2'>
            {t($ => $.bescheidCheck.result.nextSteps)}
          </Typography>
          <Stepper orientation='vertical'>
            {NOT_RECOGNIZED_STEPS.map(step => (
              <Step key={step} active>
                <StepLabel>
                  <Typography sx={{ fontWeight: 'bold' }}>
                    {t($ => $.bescheidCheck.result.notRecognized.steps[step].title)}
                  </Typography>
                </StepLabel>
                <StepContent>
                  <Typography>
                    {t($ => $.bescheidCheck.result.notRecognized.steps[step].description, {
                      formats: ACCEPTED_FILE_EXTENSION_NAMES,
                    })}
                  </Typography>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </Stack>
      )}
      {actions}
    </Stack>
  )
}

export default BescheidCheckResult
