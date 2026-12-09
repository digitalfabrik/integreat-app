import { fireEvent } from '@testing-library/react'
import React from 'react'
import { rrulestr } from 'rrule'

import { createDate, createEvent } from 'shared/testing'

import { renderWithTheme } from '../../testing/render'
import ExportEventButton from '../ExportEventButton'

describe('ExportEventButton', () => {
  it('renders correctly for a single event', () => {
    const event = createEvent()
    const { queryAllByRole, getByText } = renderWithTheme(<ExportEventButton event={event} />)
    expect(queryAllByRole('button')).toHaveLength(1)
    expect(getByText('events:export.download')).toBeDefined()
  })

  it('renders correctly for a recurring event', () => {
    const event = createEvent({ date: createDate({ recurrenceRule: rrulestr('FREQ=WEEKLY;INTERVAL=3') }) })
    const { getByText, queryAllByRole, queryByText } = renderWithTheme(<ExportEventButton event={event} />)
    expect(queryAllByRole('button')).toHaveLength(1)

    const exportButton = getByText('events:export.download')
    fireEvent.click(exportButton)
    expect(queryAllByRole('button')).toHaveLength(2)
    expect(queryAllByRole('radio')).toHaveLength(2)
    const cancelButton = getByText('common:actions.cancel')
    expect(cancelButton).toBeDefined()

    fireEvent.click(cancelButton)
    expect(queryAllByRole('radio')).toHaveLength(0)
    expect(queryByText('common:actions.cancel')).toBeNull()
  })
})
