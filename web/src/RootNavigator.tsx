import React, { ReactElement, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes, useLocation, useMatch, useParams } from 'react-router'

import {
  SUGGEST_TO_REGION_ROUTE,
  regionContentPath,
  EXTERNAL_SOURCES_ROUTE,
  REGIONS_ROUTE,
  OPEN_SOURCE_ROUTE,
  MAIN_IMPRINT_ROUTE,
  NOT_FOUND_ROUTE,
  pathnameFromRouteInformation,
  RESERVED_REGION_CONTENT_SLUGS,
  LEGACY_REGIONS_ROUTE,
  LEGACY_PLACES_ROUTE,
  PLACES_ROUTE,
  BESCHEID_CHECK_ROUTE,
} from 'shared'

import FixedRegionContentNavigator from './FixedRegionContentNavigator'
import RegionContentNavigator from './RegionContentNavigator'
import buildConfig from './constants/buildConfig'
import useScrollToTop from './hooks/useScrollToTop'
import { regionContentPattern, RoutePatterns } from './routes'
import ExternalSourcesPage from './routes/ExternalSourcesPage'
import SuggestToRegionPage from './routes/SuggestToRegionPage'
import lazyWithRetry from './utils/retryImport'

const MainImprintPage = lazyWithRetry(() => import('./routes/MainImprintPage'))
const RegionsPage = lazyWithRetry(() => import('./routes/RegionsPage'))
const NotFoundPage = lazyWithRetry(() => import('./routes/NotFoundPage'))
const OpenSourcePage = lazyWithRetry(() => import('./routes/OpenSourcePage'))
const BescheidCheckPage = lazyWithRetry(() => import('./routes/BescheidCheckPage'))

const LegacyPlacesRedirect = (): ReactElement => {
  const { regionCode, languageCode, '*': splat } = useParams()
  const { search } = useLocation()
  const lastSegment = splat ? `/${splat}` : ''
  return <Navigate to={`/${regionCode}/${languageCode}/${PLACES_ROUTE}${lastSegment}${search}`} replace />
}

type RootNavigatorProps = {
  setContentLanguage: (languageCode: string) => void
}

const RootNavigator = ({ setContentLanguage }: RootNavigatorProps): ReactElement => {
  const { i18n } = useTranslation()
  const { fixedRegion, suggestToRegion } = buildConfig().featureFlags
  const { routeParam0, routeParam1, '*': splat } = useMatch('/:routeParam0/:routeParam1/*')?.params ?? {}
  const { search } = useLocation()
  useScrollToTop()

  const detectedLanguageCode = i18n.language
  const language = routeParam1 ?? detectedLanguageCode
  const lastSegment = splat ? `/${splat}` : ''

  useEffect(() => {
    if (language !== detectedLanguageCode) {
      setContentLanguage(language)
    }
  }, [language, detectedLanguageCode, setContentLanguage])

  const regionsPath = pathnameFromRouteInformation({ route: REGIONS_ROUTE, languageCode: language })
  const fixedRegionPath = fixedRegion ? regionContentPath({ regionCode: fixedRegion, languageCode: language }) : null

  return (
    <Routes>
      {!fixedRegion && <Route path={RoutePatterns[REGIONS_ROUTE]} element={<RegionsPage languageCode={language} />} />}
      <Route path={RoutePatterns[MAIN_IMPRINT_ROUTE]} element={<MainImprintPage languageCode={language} />} />
      <Route path={RoutePatterns[NOT_FOUND_ROUTE]} element={<NotFoundPage />} />
      <Route path={RoutePatterns[EXTERNAL_SOURCES_ROUTE]} element={<ExternalSourcesPage languageCode={language} />} />
      <Route path={RoutePatterns[OPEN_SOURCE_ROUTE]} element={<OpenSourcePage languageCode={language} />} />
      {!fixedRegion && (
        <Route path={RoutePatterns[BESCHEID_CHECK_ROUTE]} element={<BescheidCheckPage languageCode={language} />} />
      )}
      <Route
        path={regionContentPattern}
        element={
          fixedRegion ? (
            <FixedRegionContentNavigator languageCode={language} fixedRegion={fixedRegion} />
          ) : (
            <RegionContentNavigator languageCode={language} />
          )
        }
      />

      {suggestToRegion && (
        <Route
          path={RoutePatterns[SUGGEST_TO_REGION_ROUTE]}
          element={<SuggestToRegionPage languageCode={language} />}
        />
      )}

      {/* Redirects */}
      <Route
        path={`/${LEGACY_REGIONS_ROUTE}/*`}
        element={<Navigate to={`/${REGIONS_ROUTE}/${lastSegment}${search}`} replace />}
      />
      <Route path={`/:regionCode/:languageCode/${LEGACY_PLACES_ROUTE}/*`} element={<LegacyPlacesRedirect />} />

      <Route path='/' element={<Navigate to={`${fixedRegionPath ?? regionsPath}${search}`} replace />} />
      {!!fixedRegionPath && (
        <Route path={RoutePatterns[REGIONS_ROUTE]} element={<Navigate to={`${fixedRegionPath}${search}`} replace />} />
      )}
      {/* Also handles redirects from /regions to /regions/de */}
      <Route path='/:regionCode' element={<Navigate to={`${fixedRegionPath ?? language}${search}`} replace />} />

      {/* Language independent urls */}
      {RESERVED_REGION_CONTENT_SLUGS.map(slug => (
        <Route
          key={slug}
          path={`/:regionCode/${slug}/*`}
          element={<Navigate to={`/${routeParam0}/${detectedLanguageCode}/${slug}${lastSegment}${search}`} replace />}
        />
      ))}
    </Routes>
  )
}

export default RootNavigator
