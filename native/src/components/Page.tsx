import { DateTime } from 'luxon'
import React, { ReactElement, ReactNode, useCallback, useState } from 'react'
import { useWindowDimensions } from 'react-native'
import styled from 'styled-components/native'

import dimensions, { getPageContainerPaddingHorizontal } from '../constants/dimensions'
import useTtsPlayer from '../hooks/useTtsPlayer'
import Caption from './Caption'
import RemoteContent from './RemoteContent'
import TimeStamp from './TimeStamp'

const Container = styled.View<{ $padding: boolean; $paddingHorizontal: number }>(
  ({ $padding, $paddingHorizontal }) => ({
    ...($padding ? { paddingTop: 0, paddingHorizontal: $paddingHorizontal, paddingBottom: 8 } : {}),
  }),
)
const SpaceForTts = styled.View<{ $ttsPlayerVisible: boolean }>(({ $ttsPlayerVisible }) => ({
  height: $ttsPlayerVisible ? dimensions.ttsPlayerHeight + dimensions.bottomNavigationHeight : 0,
}))

const BeforeTitleContainer = styled.View({
  paddingTop: 16,
})

type PageProps = {
  title: string
  beforeTitle?: ReactElement
  content: string
  beforeContent?: ReactNode
  afterContent?: ReactNode
  footer?: ReactNode
  language: string
  lastUpdate?: DateTime
  padding?: boolean
}

const Page = ({
  title,
  beforeTitle,
  content,
  beforeContent,
  afterContent,
  footer,
  language,
  lastUpdate,
  padding = true,
}: PageProps): ReactElement => {
  const [loading, setLoading] = useState(content.length !== 0)
  const { visible: ttsPlayerVisible } = useTtsPlayer()
  const { width } = useWindowDimensions()
  const paddingHorizontal = getPageContainerPaddingHorizontal(width)

  const onLoad = useCallback(() => setLoading(false), [setLoading])

  return (
    <Container $padding={padding} $paddingHorizontal={paddingHorizontal}>
      {!loading && beforeTitle && <BeforeTitleContainer>{beforeTitle}</BeforeTitleContainer>}
      {!loading && <Caption title={title} language={language} style={beforeTitle ? { paddingTop: 8 } : undefined} />}
      {!loading && beforeContent}
      <RemoteContent content={content} onLoad={onLoad} loading={loading} language={language} />
      {!loading && afterContent}
      {!loading && !!content && lastUpdate && <TimeStamp lastUpdate={lastUpdate} />}
      {!loading && footer}
      <SpaceForTts $ttsPlayerVisible={ttsPlayerVisible} />
    </Container>
  )
}

export default Page
