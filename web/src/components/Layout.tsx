import Stack from '@mui/material/Stack'
import { styled } from '@mui/material/styles'
import React, { Fragment, ReactElement, ReactNode } from 'react'

import { LAYOUT_ELEMENT_ID, MAIN_ELEMENT_ID } from '../constants/layout'
import useDimensions, { Dimensions } from '../hooks/useDimensions'
import FeedbackContainer from './FeedbackContainer'
import MobileBanner from './MobileBanner'
import SkipToContent from './SkipToContent'
import PrintHidden from './base/PrintHidden'

export const RichLayout = styled('div')(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  // 100vh is a fallback for firefox https://caniuse.com/?search=lvh
  minHeight: ['100vh', '100lvh'],
  flexDirection: 'column',
  justifyContent: 'space-between',
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.default,
  fontFamily: theme.typography.fontFamily,

  '& a, & button': {
    '&:focus-visible': {
      outline: `2px solid ${theme.palette.text.primary}`,
    },
  },
}))

const Body = styled('div')<{ fitScreen: boolean; dimensions: Dimensions }>(({ theme, fitScreen, dimensions }) => ({
  width: '100%',
  boxSizing: 'border-box',
  marginInline: 'auto',
  flexGrow: 1,
  backgroundColor: theme.palette.background.default,
  overflowWrap: 'break-word',
  minHeight: '100%',
  display: 'flex',

  ...(fitScreen
    ? // Fix jumping iOS Safari Toolbar by prevent scrolling on body
      {
        // CSS specific to iOS safari devices
        '@supports (-webkit-touch-callout: none)': {
          position: 'fixed',
          top: dimensions.headerHeight,
          overflow: 'hidden',
        },
      }
    : // https://aykevl.nl/2014/09/fix-jumping-scrollbar
      {
        [theme.breakpoints.up('lg')]: {
          paddingInline: `calc((100vw - ${theme.breakpoints.values.lg}px) / 2) calc((200% - 100vw - ${theme.breakpoints.values.lg}px) / 2)`,
        },
      }),
}))

const Main = styled('main')<{ fitScreen: boolean }>(({ theme, fitScreen }) => ({
  display: 'inline-block',
  width: fitScreen ? '100%' : `calc(${theme.breakpoints.values.lg}px - 240px)`,
  maxWidth: fitScreen ? '100%' : 'calc(100% - 240px)',
  boxSizing: 'border-box',
  marginInline: 'auto',
  ...(fitScreen ? {} : { paddingInline: 16, paddingBottom: 32 }),
  textAlign: 'start',
  overflowWrap: 'break-word',

  [theme.breakpoints.down('md')]: {
    width: '100%',
    maxWidth: 'initial',
  },
}))

const Aside = styled('aside')(({ theme }) => ({
  position: 'fixed',
  top: '35%',
  width: 100,
  left: 0,

  [theme.breakpoints.up('lg')]: {
    insetInlineStart: 8,
  },
}))

const Spacer = styled(Stack)({
  transition: 'height 250ms ease-in',
})

type LayoutProps = {
  footer?: ReactNode
  header?: ReactNode
  toolbar?: ReactElement | null
  children?: ReactNode
  fitScreen?: boolean
  skipToContentVisible?: boolean
  feedbackSlug?: string | null
  feedbackRegionCode?: string | null
  printContentOnly?: boolean
}

const Layout = ({
  footer,
  header,
  toolbar,
  children,
  fitScreen = false,
  skipToContentVisible = true,
  feedbackSlug = null,
  feedbackRegionCode = null,
  printContentOnly = false,
}: LayoutProps): ReactElement => {
  const PrintWrapper = printContentOnly ? PrintHidden : Fragment
  const dimensions = useDimensions()
  const { ttsPlayerHeight, bottomNavigationHeight } = dimensions
  const extraChatButtonPadding = 16
  const extraBottomSpace = ttsPlayerHeight + (bottomNavigationHeight ?? 0) + extraChatButtonPadding

  return (
    <RichLayout id={LAYOUT_ELEMENT_ID}>
      {skipToContentVisible && <SkipToContent />}
      <PrintWrapper>
        {!fitScreen && <MobileBanner />}
        {header}
      </PrintWrapper>
      <Body dimensions={dimensions} fitScreen={fitScreen}>
        {toolbar && (
          <PrintWrapper>
            <Aside>{toolbar}</Aside>
          </PrintWrapper>
        )}
        <Main id={MAIN_ELEMENT_ID} fitScreen={fitScreen}>
          {children}
          {!fitScreen && <Spacer sx={{ height: extraBottomSpace }} />}
        </Main>
      </Body>
      <PrintWrapper>{footer}</PrintWrapper>
      <FeedbackContainer slug={feedbackSlug} regionCode={feedbackRegionCode} />
    </RichLayout>
  )
}

export default Layout
