import React, { ReactElement, ReactNode, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button, Card } from 'react-native-paper'
import styled, { useTheme } from 'styled-components/native'

import { CHAT_ROUTE, FEEDBACK_ROUTE, getChatName, RATING_NEGATIVE, SEARCH_ROUTE } from 'shared'
import { useSendFeedback } from 'shared/api'
import { config } from 'translations'

import { FeedbackHintIcon } from '../assets'
import Link from '../components/Link'
import Icon from '../components/base/Icon'
import Text from '../components/base/Text'
import buildConfig from '../constants/buildConfig'
import useNavigate from '../hooks/useNavigate'
import { determineApiUrl } from '../utils/helpers'
import { captureError } from '../utils/sentry'
import Alert from './Alert'

const InformButton = styled(Button)(({ theme }) => ({
  width: '80%',
  backgroundColor: theme.colors.background,
}))

const Container = styled(View)(({ theme }) => ({
  flex: 1,
  backgroundColor: theme.colors.background,
  paddingVertical: 8,
  paddingHorizontal: 20,
  gap: 8,
}))

const BulletItemWrapper = styled.View({
  flex: 1,
  paddingBottom: 8,
})

const StyledCard = styled(Card)(({ theme }) => ({
  backgroundColor: theme.colors.surfaceVariant,
  gap: 4,
}))

const BulletRow = styled.View({
  flexDirection: 'row',
  gap: 8,
})

const BulletText = styled(Text)({
  flexShrink: 1,
})

const BulletItem = ({ children }: { children: ReactNode }): ReactElement => (
  <BulletRow>
    <Text variant='body2' aria-hidden>
      {'\u2022'}
    </Text>
    <BulletText variant='body2'>{children}</BulletText>
  </BulletRow>
)

type SearchFeedbackProps = {
  language: string
  regionCode: string
  query: string
  hasResults: boolean
  isChatEnabled: boolean
}

const SearchFeedback = ({
  language,
  regionCode,
  query,
  hasResults,
  isChatEnabled,
}: SearchFeedbackProps): ReactElement => {
  const { t } = useTranslation()
  const theme = useTheme()
  const { navigation } = useNavigate()
  const [dismissed, setDismissed] = useState(false)
  const { sendingStatus, setSendingStatus, sendFeedback } = useSendFeedback(determineApiUrl, captureError)

  const handleSubmit = () =>
    sendFeedback({
      routeName: SEARCH_ROUTE,
      region: regionCode,
      language,
      comment: '',
      contactMail: '',
      query,
      rating: RATING_NEGATIVE,
    })

  const submitted = sendingStatus === 'successful' || sendingStatus === 'failed'
  const navigateToFeedback = () => {
    navigation.navigate(FEEDBACK_ROUTE, {
      routeName: SEARCH_ROUTE,
      language,
      regionCode,
      query,
      rating: RATING_NEGATIVE,
    })
  }

  const fallbackLanguage = config.sourceLanguage
  const title = hasResults
    ? t($ => $.feedback.search.informationNotFound)
    : t($ =>
        language === fallbackLanguage
          ? $.feedback.search.noResultsInUserLanguage
          : $.feedback.search.noResultsInUserAndSourceLanguage,
      )

  return (
    <Container>
      <Text variant='subtitle1'>{title}</Text>
      <Text variant='subtitle2'>{t($ => $.feedback.search.tryOptions)}</Text>
      <BulletItemWrapper>
        <BulletItem>{t($ => $.feedback.search.options.useSearchTerm)}</BulletItem>
        <BulletItem>{t($ => $.feedback.search.options.useSingleWord)}</BulletItem>
        {isChatEnabled && (
          <BulletItem>
            <Trans
              ns='feedback'
              i18nKey={$ => $.feedback.search.options.askChat}
              values={{ name: getChatName(buildConfig().appName) }}
              components={{
                Link: <Link onPress={() => navigation.navigate(CHAT_ROUTE)} />,
              }}
            />
          </BulletItem>
        )}
      </BulletItemWrapper>
      {sendingStatus === 'successful' && !dismissed && (
        <Alert
          severity='success'
          title={t($ => $.feedback.thanks.title)}
          description={`${t($ => $.feedback.thanks.description)}\n${t($ => $.feedback.thanks.addDetails)}`}
          onClose={() => setDismissed(true)}
          actions={
            <Link
              onPress={navigateToFeedback}
              style={{ paddingVertical: 0, alignSelf: 'auto', color: theme.colors.primaryDark }}>
              {t($ => $.feedback.give)}
            </Link>
          }
        />
      )}
      {sendingStatus === 'failed' && !dismissed && (
        <Alert
          severity='error'
          title={t($ => $.error.title)}
          description={t($ => $.error.unknownError)}
          onClose={() => setSendingStatus('idle')}
        />
      )}
      {!submitted && (
        <StyledCard mode='outlined'>
          <Card.Content style={{ flexDirection: 'row', gap: 12 }}>
            <Icon icon={FeedbackHintIcon} style={{ width: 64, height: 64 }} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant='subtitle2'>{t($ => $.feedback.search.informationMissing)}</Text>
              <Text variant='body2'>{t($ => $.feedback.search.helpToImprove, { appName: buildConfig().appName })}</Text>
              <InformButton
                mode='outlined'
                icon='bell-outline'
                onPress={handleSubmit}
                disabled={sendingStatus === 'sending'}>
                {t($ => $.feedback.search.informUs)}
              </InformButton>
            </View>
          </Card.Content>
        </StyledCard>
      )}
    </Container>
  )
}

export default SearchFeedback
