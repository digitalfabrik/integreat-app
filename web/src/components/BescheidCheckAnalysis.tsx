import Stack from '@mui/material/Stack'
import React, { ReactElement, useEffect, useState } from 'react'

import { BESCHEID_CHECK_ROUTE, BescheidCheckProgressStatus } from 'shared'
import { analyzeBescheid, BescheidCheckResult as AnalysisResult } from 'shared/api'

import { captureError } from '../utils/sentry'
import BescheidCheckCounselingProfile from './BescheidCheckCounselingProfile'
import BescheidCheckProgress from './BescheidCheckProgress'
import BescheidCheckResult from './BescheidCheckResult'
import { SelectedFile } from './FileSelection'

type BescheidCheckAnalysisProps = {
  languageCode: string
  regionCode: string | undefined
  files: SelectedFile[]
  startNewAnalysis: () => void
}

const BescheidCheckAnalysis = ({
  languageCode,
  regionCode,
  files,
  startNewAnalysis,
}: BescheidCheckAnalysisProps): ReactElement => {
  const [status, setStatus] = useState<BescheidCheckProgressStatus>('uploading')
  const [error, setError] = useState<Error | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    analyzeBescheid({
      languageCode,
      regionCode: regionCode ?? BESCHEID_CHECK_ROUTE,
      files: files.map(({ file }) => file),
      onStage: setStatus,
      signal: controller.signal,
    })
      .then(analysisResult => {
        setResult(analysisResult)
        setStatus('done')
      })
      .catch(analysisError => {
        if (!controller.signal.aborted) {
          setError(analysisError instanceof Error ? analysisError : new Error())
          captureError(analysisError)
        }
      })
    return () => controller.abort()
  }, [languageCode, regionCode, files, attempt])

  const retry = () => {
    setStatus('uploading')
    setError(null)
    setAttempt(previous => previous + 1)
  }

  if (showResult && result) {
    return <BescheidCheckResult result={result} startNewAnalysis={startNewAnalysis} />
  }

  return (
    <Stack sx={{ gap: 6 }}>
      <BescheidCheckProgress
        status={status}
        error={error}
        retry={retry}
        showResult={() => setShowResult(true)}
        startNewAnalysis={startNewAnalysis}
      />
      <BescheidCheckCounselingProfile regionCode={regionCode} />
    </Stack>
  )
}

export default BescheidCheckAnalysis
