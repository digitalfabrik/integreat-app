import React from 'react'

import { createContact } from 'shared/testing'

import { renderWithTheme } from '../../testing/render'
import Contact from '../Contact'

describe('Contact', () => {
  const fullContact = createContact()

  it('should render correctly with all contact information', () => {
    const contact = fullContact
    const { getByText } = renderWithTheme(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByText('common:contacts.website')).toBeTruthy()
    expect(getByText(contact.phoneNumber!)).toBeTruthy()
    expect(getByText(contact.mobileNumber!)).toBeTruthy()
    expect(getByText(contact.email!)).toBeTruthy()
  })

  it('should render correctly without website', () => {
    const contact = createContact({ website: null })
    const { getByText, queryByText } = renderWithTheme(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(queryByText('common:contacts.website')).toBeNull()
    expect(getByText(contact.phoneNumber!)).toBeTruthy()
    expect(getByText(contact.mobileNumber!)).toBeTruthy()
    expect(getByText(contact.email!)).toBeTruthy()
  })

  it('should render correctly without phone number', () => {
    const contact = createContact({ phoneNumber: null })
    const { getByText, queryByText } = renderWithTheme(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByText('common:contacts.website')).toBeTruthy()
    expect(queryByText(fullContact.phoneNumber!)).toBeNull()
    expect(getByText(contact.mobileNumber!)).toBeTruthy()
    expect(getByText(contact.email!)).toBeTruthy()
  })

  it('should render correctly without email', () => {
    const contact = createContact({ email: null })
    const { getByText, queryByText } = renderWithTheme(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByText('common:contacts.website')).toBeTruthy()
    expect(getByText(contact.phoneNumber!)).toBeTruthy()
    expect(getByText(contact.mobileNumber!)).toBeTruthy()
    expect(queryByText(fullContact.email!)).toBeNull()
  })

  it('should render correctly without mobile phone number', () => {
    const contact = createContact({ mobileNumber: null })
    const { getByText, queryByText } = renderWithTheme(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByText('common:contacts.website')).toBeTruthy()
    expect(getByText(contact.phoneNumber!)).toBeTruthy()
    expect(queryByText(fullContact.mobileNumber!)).toBeNull()
    expect(getByText(contact.email!)).toBeTruthy()
  })
})
