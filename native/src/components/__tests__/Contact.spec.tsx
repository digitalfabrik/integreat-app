import React from 'react'

import { createContact } from 'shared/testing'

import render from '../../testing/render'
import Contact from '../Contact'

jest.mock('../base/Icon')

describe('Contact', () => {
  it('should render correctly with all contact information', async () => {
    const contact = createContact()
    const { getByLabelText, getByText } = await render(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByLabelText('common:contacts.website')).toHaveTextContent('common:contacts.website')
    expect(getByLabelText('common:contacts.phone.title')).toHaveTextContent(contact.phoneNumber!)
    expect(getByLabelText('common:contacts.phone.mobile')).toHaveTextContent(contact.mobileNumber!)
    expect(getByLabelText('common:contacts.email')).toHaveTextContent(contact.email!)
  })

  it('should render correctly without website', async () => {
    const contact = createContact({ website: null })
    const { getByText, getByLabelText, queryByLabelText } = await render(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(queryByLabelText('common:contacts.website')).toBeNull()
    expect(getByLabelText('common:contacts.phone.title')).toHaveTextContent(contact.phoneNumber!)
    expect(getByLabelText('common:contacts.phone.mobile')).toHaveTextContent(contact.mobileNumber!)
    expect(getByLabelText('common:contacts.email')).toHaveTextContent(contact.email!)
  })

  it('should render correctly without phone number', async () => {
    const contact = createContact({ phoneNumber: null })
    const { getByText, getByLabelText, queryByLabelText } = await render(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByLabelText('common:contacts.website')).toHaveTextContent('common:contacts.website')
    expect(queryByLabelText('common:contacts.phone.title')).toBeNull()
    expect(getByLabelText('common:contacts.phone.mobile')).toHaveTextContent(contact.mobileNumber!)
    expect(getByLabelText('common:contacts.email')).toHaveTextContent(contact.email!)
  })

  it('should render correctly without email', async () => {
    const contact = createContact({ email: null })
    const { getByText, getByLabelText, queryByLabelText } = await render(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByLabelText('common:contacts.website')).toHaveTextContent('common:contacts.website')
    expect(getByLabelText('common:contacts.phone.title')).toHaveTextContent(contact.phoneNumber!)
    expect(getByLabelText('common:contacts.phone.mobile')).toHaveTextContent(contact.mobileNumber!)
    expect(queryByLabelText('common:contacts.email')).toBeNull()
  })

  it('should render correctly without mobile phone number', async () => {
    const contact = createContact({ mobileNumber: null })
    const { getByText, getByLabelText, queryByLabelText } = await render(<Contact contact={contact} />)
    expect(getByText(contact.headline!)).toBeTruthy()
    expect(getByLabelText('common:contacts.website')).toHaveTextContent('common:contacts.website')
    expect(getByLabelText('common:contacts.phone.title')).toHaveTextContent(contact.phoneNumber!)
    expect(queryByLabelText('common:contacts.phone.mobile')).toBeNull()
    expect(getByLabelText('common:contacts.email')).toHaveTextContent(contact.email!)
  })
})
