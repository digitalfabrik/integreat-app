import React, { ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { Button } from 'react-native-paper'
import styled from 'styled-components/native'

import { DEFAULT_ROWS_NUMBER, FeedbackRouteType, Rating } from 'shared'
import { useSendFeedback } from 'shared/api'

import Alert from '../components/Alert'
import Caption from '../components/Caption'
import FeedbackButtons from '../components/FeedbackButtons'
import LoadingSpinner from '../components/LoadingSpinner'
import Note from '../components/Note'
import PrivacyCheckbox from '../components/PrivacyCheckbox'
import InputSection from '../components/base/InputSection'
import Text from '../components/base/Text'
import { NavigationProps, RouteProps } from '../constants/NavigationTypes'
import buildConfig from '../constants/buildConfig'
import useSetRouteTitle from '../hooks/useSetRouteTitle'
import { determineApiUrl } from '../utils/helpers'
import { captureError } from '../utils/sentry'

const Container = styled(View)(({ theme }) => ({
  flex: 1,
  backgroundColor: theme.colors.background,
  paddingVertical: 8,
  paddingHorizontal: 20,
}))

const Wrapper = styled(View)({
  gap: 8,
})

type FeedbackProps = {
  route: RouteProps<FeedbackRouteType>
  navigation: NavigationProps<FeedbackRouteType>
}

const Feedback = ({ route, navigation }: FeedbackProps): ReactElement => {
  const { query, language, routeName, regionCode, slug, rating: initialRating } = route.params
  const [comment, setComment] = useState('')
  const [contactMail, setContactMail] = useState('')
  const [rating, setRating] = useState<Rating | null>(initialRating ?? null)
  const [searchTerm, setSearchTerm] = useState(query)
  const [privacyPolicyAccepted, setPrivacyPolicyAccepted] = useState(false)
  const { sendingStatus, sendFeedback } = useSendFeedback(determineApiUrl, captureError)
  const { t } = useTranslation()
  useSetRouteTitle(t($ => $.feedback.title))

  const isSearchFeedback = searchTerm !== undefined
  const feedbackMissing = rating === null && comment.trim().length === 0 && !searchTerm
  const submitFeedbackDisabled = feedbackMissing || !privacyPolicyAccepted

  const handleSubmit = () =>
    sendFeedback({
      routeName,
      region: regionCode,
      language,
      comment,
      contactMail,
      query: searchTerm,
      slug,
      rating,
    })

  if (sendingStatus === 'sending') {
    return (
      <Container>
        <LoadingSpinner />
      </Container>
    )
  }

  if (sendingStatus === 'successful') {
    return (
      <Container>
        <Alert
          severity='success'
          title={t($ => $.feedback.thanks.title)}
          description={t($ => $.feedback.thanks.description)}
          onClose={navigation.goBack}
        />
      </Container>
    )
  }

  return (
    <Container>
      <KeyboardAwareScrollView keyboardShouldPersistTaps='handled'>
        <Wrapper>
          {isSearchFeedback ? (
            <InputSection
              title={t($ => $.feedback.search.searchTermDescription)}
              value={searchTerm}
              onChange={setSearchTerm}
              accessibilityRole='search'
            />
          ) : (
            <>
              <Caption title={t($ => $.feedback.title)} />
              <FeedbackButtons rating={rating} setRating={setRating} />
            </>
          )}
          <InputSection
            title={t($ => $.feedback.comment.title)}
            description={t($ => $.feedback.comment.description, { appName: buildConfig().appName })}
            value={comment}
            onChange={setComment}
            multiline
            numberOfLines={DEFAULT_ROWS_NUMBER}
            showOptional
            accessibilityRole='text'
          />
          <InputSection
            title={t($ => $.feedback.contactEmail)}
            value={contactMail}
            onChange={setContactMail}
            keyboardType='email-address'
            showOptional
            accessibilityRole='text'
          />
          {sendingStatus === 'failed' && (
            <Text
              variant='body2'
              style={{ textAlign: 'left' }}
              accessibilityRole='alert'
              accessibilityLiveRegion='assertive'>
              {t($ => $.error.unknownError)}
            </Text>
          )}
          <PrivacyCheckbox language={language} checked={privacyPolicyAccepted} setChecked={setPrivacyPolicyAccepted} />
          {submitFeedbackDisabled && (
            <Note text={t($ => (feedbackMissing ? $.feedback.required : $.common.privacy.required))} />
          )}
          <Button disabled={submitFeedbackDisabled} onPress={handleSubmit} mode='contained' style={{ marginTop: 16 }}>
            {t($ => $.common.actions.send)}
          </Button>
        </Wrapper>
      </KeyboardAwareScrollView>
    </Container>
  )
}

export default Feedback
