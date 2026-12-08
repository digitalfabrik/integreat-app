import { css } from '@emotion/react'
import Stack from '@mui/material/Stack'
import { styled } from '@mui/material/styles'
import React, { Fragment, ReactElement, ReactNode } from 'react'

import { LAYOUT_ELEMENT_ID, MAIN_ELEMENT_ID } from '../constants/layout'
import useDimensions, { Dimensions } from '../hooks/useDimensions'
import MobileBanner from './MobileBanner'
import SkipToContent from './SkipToContent'
import PrintHidden from './base/PrintHidden'

export const RichLayout = styled('div')`
  position: relative;
  display: flex;
  min-height: 100vh; /* Fallback for firefox https://caniuse.com/?search=lvh */
  min-height: 100lvh;
  flex-direction: column;
  justify-content: space-between;
  color: ${props => props.theme.palette.text.primary};
  background-color: ${props => props.theme.palette.background.default};
  font-family: ${props => props.theme.typography.fontFamily};

  a,
  button {
    &:focus-visible {
      outline: 2px solid ${props => props.theme.palette.text.primary};
    }
  }
`

const Body = styled('div')<{ fitScreen: boolean; dimensions: Dimensions }>`
  width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
  flex-grow: 1;
  background-color: ${props => props.theme.palette.background.default};
  overflow-wrap: break-word;
  min-height: 100%;
  display: flex;

  ${props =>
    props.fitScreen
      ? /* Fix jumping iOS Safari Toolbar by prevent scrolling on body */
        css`
          @supports (-webkit-touch-callout: none) {
            /* CSS specific to iOS safari devices */
            position: fixed;
            top: ${props.dimensions.headerHeight}px;
            overflow: hidden;
          }
        `
      : /* https://aykevl.nl/2014/09/fix-jumping-scrollbar */
        css`
          ${props.theme.breakpoints.up('lg')} {
            padding-inline: calc((100vw - ${props.theme.breakpoints.values.lg}px) / 2)
              calc((200% - 100vw - ${props.theme.breakpoints.values.lg}px) / 2);
          }
        `};
`

const Main = styled('main')<{ fitScreen: boolean }>`
  display: inline-block;
  width: ${props => (props.fitScreen ? '100%' : `calc(${props.theme.breakpoints.values.lg}px - 240px)`)};
  max-width: ${props => (props.fitScreen ? '100%' : `calc(100% - 240px)`)};
  box-sizing: border-box;
  margin: 0 auto;
  padding: ${props => (props.fitScreen ? '0' : `0 16px 32px`)};
  text-align: start;
  overflow-wrap: break-word;

  ${props => props.theme.breakpoints.down('md')} {
    position: static;
    width: 100%;
    max-width: initial;
    margin-top: 0;
  }
`

const Aside = styled('aside')`
  position: fixed;
  top: 35%;
  width: 100px;
  left: 0;

  ${props => props.theme.breakpoints.up('lg')} {
    inset-inline-start: 8px;
  }
`

const Spacer = styled(Stack)`
  transition: height 250ms ease-in;
`

type LayoutProps = {
  footer?: ReactNode
  header?: ReactNode
  toolbar?: ReactElement | null
  children?: ReactNode
  fitScreen?: boolean
  skipToContentVisible?: boolean
  printContentOnly?: boolean
}

const Layout = ({
  footer,
  header,
  toolbar,
  children,
  fitScreen = false,
  skipToContentVisible = true,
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
    </RichLayout>
  )
}

export default Layout
