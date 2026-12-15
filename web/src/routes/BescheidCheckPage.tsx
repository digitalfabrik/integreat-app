import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import CheckIcon from '@mui/icons-material/Check'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import { styled } from '@mui/material/styles'
import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

import {
  BESCHEID_CHECK_ROUTE,
  bescheidCheckName,
  parseQueryParams,
  pathnameFromRouteInformation,
  regionContentPath,
  REGIONS_ROUTE,
} from 'shared'
import { createRegionEndpoint } from 'shared/api'

import BackButton from '../components/BackButton'
import BescheidCheckAnalysis from '../components/BescheidCheckAnalysis'
import BescheidCheckFileSelection from '../components/BescheidCheckFileSelection'
import FailureSwitcherWithHelmet from '../components/FailureSwitcherWithHelmet'
import { SelectedFile } from '../components/FileSelection'
import Footer from '../components/Footer'
import GeneralHeader from '../components/GeneralHeader'
import Layout from '../components/Layout'
import H1 from '../components/base/H1'
import { cmsApiBaseUrl } from '../constants/urls'
import useDimensions from '../hooks/useDimensions'
import useQueryFromEndpoint from '../hooks/useQueryFromEndpoint'

const ANALYSIS_STATE = 'analysis'

const StyledChip = styled(Chip)(() => ({
  backgroundColor: 'transparent',
}))

const Row = styled(Stack)({
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
})

type BescheidCheckPageProps = {
  languageCode: string
}

const BescheidCheckPage = ({ languageCode }: BescheidCheckPageProps): ReactElement => {
  const [searchParams] = useSearchParams()
  const { region: regionCode } = parseQueryParams(searchParams)
  const [files, setFiles] = useState<SelectedFile[]>([])
  const [privacyPolicyAccepted, setPrivacyPolicyAccepted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { mobile } = useDimensions()
  const { error } = useQueryFromEndpoint(createRegionEndpoint, cmsApiBaseUrl, { region: BESCHEID_CHECK_ROUTE })
  const showAnalysis = submitted && location.state === ANALYSIS_STATE && files.length > 0

  if (error) {
    return (
      <Layout header={<GeneralHeader languageCode={languageCode} />} footer={<Footer />}>
        <FailureSwitcherWithHelmet error={error} />
      </Layout>
    )
  }

  const fallbackBackTo = regionCode
    ? regionContentPath({ regionCode, languageCode })
    : pathnameFromRouteInformation({ route: REGIONS_ROUTE, languageCode })

  const submit = () => {
    setSubmitted(true)
    navigate({ search: location.search }, { state: ANALYSIS_STATE })
  }

  const startNewAnalysis = () => {
    files.forEach(({ url }) => URL.revokeObjectURL(url))
    setFiles([])
    navigate({ pathname: `/${BESCHEID_CHECK_ROUTE}/${languageCode}`, search: location.search }, { replace: true })
  }

  return (
    <Layout header={<GeneralHeader languageCode={languageCode} />} footer={<Footer />} printContentOnly>
      <BackButton key={showAnalysis.toString()} fallback={fallbackBackTo} />
      <Row sx={{ marginBlock: mobile ? 2 : 3, flexWrap: 'wrap' }}>
        <H1 sx={{ typography: 'h4', marginBlock: 0 }}>{bescheidCheckName}</H1>
        <Row sx={{ flexWrap: 'wrap' }}>
          <StyledChip label={t($ => $.common.labels.beta)} variant='outlined' size='small' />
          <StyledChip
            icon={<CheckIcon />}
            label={t($ => $.bescheidCheck.expertExplanations)}
            variant='outlined'
            size='small'
          />
          <StyledChip
            icon={<AutoAwesomeIcon />}
            label={t($ => $.common.labels.aiSupported)}
            variant='outlined'
            size='small'
          />
        </Row>
      </Row>
      {showAnalysis ? (
        <BescheidCheckAnalysis
          languageCode={languageCode}
          regionCode={regionCode}
          files={files}
          startNewAnalysis={startNewAnalysis}
        />
      ) : (
        <BescheidCheckFileSelection
          languageCode={languageCode}
          files={files}
          setFiles={setFiles}
          privacyPolicyAccepted={privacyPolicyAccepted}
          setPrivacyPolicyAccepted={setPrivacyPolicyAccepted}
          submit={submit}
        />
      )}
    </Layout>
  )
}

export default BescheidCheckPage
