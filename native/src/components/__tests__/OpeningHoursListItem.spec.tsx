import { userEvent, waitFor } from '@testing-library/react-native'
import React from 'react'

import { createOpeningHours } from 'shared/testing'

import renderWithTheme from '../../testing/render'
import OpeningHoursListItem from '../OpeningHoursListItem'

jest.mock('../AppointmentOnlyOverlay', () => {
  const React = require('react')
  const { Text, TouchableOpacity } = require('react-native')
  return {
    __esModule: true,
    default: ({ isVisible, closeOverlay }: { isVisible: boolean; closeOverlay: () => void }) =>
      isVisible ? (
        <>
          <Text>places:makeAppointmentTooltipWithLink</Text>
          <TouchableOpacity onPress={closeOverlay}>
            <Text>common:actions.close</Text>
          </TouchableOpacity>
        </>
      ) : null,
  }
})

jest.useFakeTimers() // fixes a console warning because userEvents can take a long time, not actually necessary

describe('OpeningEntry', () => {
  const timeSlots = [
    { end: '18:00', start: '13:00', timezone: 'Europe/Berlin' },
    { end: '12:00', start: '08:00', timezone: 'Europe/Berlin' },
  ]
  const currentWeekday = 'Monday'
  const renderOpeningEntries = (
    openAllDay: boolean,
    closedAllDay: boolean,
    isCurrentDay: boolean,
    appointmentOnly: boolean,
  ) =>
    renderWithTheme(
      <OpeningHoursListItem
        weekday={currentWeekday}
        isCurrentDay={isCurrentDay}
        appointmentUrl={null}
        openingHours={createOpeningHours({ openAllDay, closedAllDay, timeSlots, appointmentOnly })}
      />,
    )
  it('should display the timeslots of a weekday', async () => {
    const { getByText, queryByText } = await renderOpeningEntries(false, false, false, false)
    expect(getByText(`${timeSlots[0]!.start}-${timeSlots[0]!.end}`)).toBeTruthy()
    expect(getByText(`${timeSlots[1]!.start}-${timeSlots[1]!.end}`)).toBeTruthy()
    expect(queryByText('places:hours.allDay')).toBeFalsy()
    expect(queryByText('places:hours.closed')).toBeFalsy()
  })

  it('should display all day opened for the weekday if allDay flag is true', async () => {
    const { getByText, queryByText } = await renderOpeningEntries(true, false, false, false)
    expect(getByText('places:hours.allDay')).toBeTruthy()
    expect(queryByText(`${timeSlots[0]!.start}-${timeSlots[0]!.end}`)).toBeFalsy()
    expect(queryByText(`${timeSlots[1]!.start}-${timeSlots[1]!.end}`)).toBeFalsy()
    expect(queryByText('places:hours.closed')).toBeFalsy()
  })

  it('should display closed for the weekday if closed flag is true', async () => {
    const { getByText, queryByText } = await renderOpeningEntries(false, true, false, false)
    expect(getByText('places:hours.closed')).toBeTruthy()
    expect(queryByText(`${timeSlots[0]!.start}-${timeSlots[0]!.end}`)).toBeFalsy()
    expect(queryByText(`${timeSlots[1]!.start}-${timeSlots[1]!.end}`)).toBeFalsy()
    expect(queryByText('places:hours.allDay')).toBeFalsy()
  })

  it('should highlight the timeslot of the current weekday bold', async () => {
    const expectedStyle = { fontFamily: 'Raleway-Bold' }
    const { getByText } = await renderOpeningEntries(false, false, true, false)
    const timeSlotLabel = getByText(currentWeekday)
    const timeSlot = getByText(`${timeSlots[0]!.start}-${timeSlots[0]!.end}`)
    expect(timeSlotLabel).toBeTruthy()
    expect(timeSlot).toBeTruthy()
    expect(timeSlotLabel).toHaveStyle(expectedStyle)
    expect(timeSlot).toHaveStyle(expectedStyle)
  })

  it('should show that the location is only open with an appointment and toggle the overlay', async () => {
    const user = userEvent.setup()
    const { getByLabelText, getByText, queryByText } = await renderOpeningEntries(false, false, false, true)
    const appointmentOnlyIcon = getByLabelText('places:hours.appointment.required')
    expect(appointmentOnlyIcon).toBeDefined()
    expect(queryByText('places:hours.appointment.make.description')).toBeNull()

    await user.press(appointmentOnlyIcon)
    expect(queryByText('places:hours.appointment.make.description')).toBeDefined()

    await user.press(getByText('common:actions.close'))
    await waitFor(() => expect(queryByText('places:hours.appointment.make.description')).toBeNull())
  })
})
