import Stack from '@mui/material/Stack'
import React, { ReactElement, useEffect, useState } from 'react'

import { BESCHEID_CHECK_ROUTE, BescheidCheckProgressStatus } from 'shared'
import { analyzeBescheid, BescheidCheckResultType } from 'shared/api'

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
  const [result, setResult] = useState<BescheidCheckResultType | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [profileExpanded, setProfileExpanded] = useState(false)
  // True while the user is filling in the counseling profile after coming from the results
  const [editingProfileFromResult, setEditingProfileFromResult] = useState(false)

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

  const openResult = () => {
    setEditingProfileFromResult(false)
    setShowResult(true)
  }

  // The result stays in state, so going to the form and back doesn't re-run the analysis.
  const editCounselingProfile = () => {
    setShowResult(false)
    setProfileExpanded(true)
    setEditingProfileFromResult(true)
  }

  if (showResult && result) {
    return (
      <BescheidCheckResult
        result={result}
        editCounselingProfile={editCounselingProfile}
        startNewAnalysis={startNewAnalysis}
      />
    )
  }

  return (
    <Stack sx={{ gap: 6 }}>
      <BescheidCheckProgress
        status={status}
        error={error}
        retry={retry}
        showResult={openResult}
        startNewAnalysis={startNewAnalysis}
      />
      <BescheidCheckCounselingProfile
        regionCode={regionCode}
        expanded={profileExpanded}
        onExpandedChange={setProfileExpanded}
        onSubmit={editingProfileFromResult ? openResult : undefined}
      />
    </Stack>
  )
}

export default BescheidCheckAnalysis
