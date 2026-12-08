import { DateTime } from 'luxon'
import { rrulestr } from 'rrule'

import EventModel from '../../api/models/EventModel.ts'
import { createDate, createEvent } from '../../testing/index.ts'
import { DateGroupKey, filterEvents, groupEventsByDate } from '../events.ts'

jest.useFakeTimers({ now: new Date('2023-10-02T10:00:00.000+02:00') })

describe('events', () => {
  describe('filterEvents', () => {
    const createEventWithDate = (id: number, startDate: DateTime, endDate: DateTime): EventModel =>
      createEvent({ id, date: createDate({ startDate, endDate }) })

    const now = DateTime.local()

    const events = [
      createEventWithDate(1, now.minus({ days: 5 }), now.minus({ days: 5 }).plus({ hours: 2 })), // start: 2023-11-02, end: start + plus 2H
      createEventWithDate(2, now.minus({ days: 2 }), now.minus({ days: 2 }).plus({ hours: 2 })), // start: 2023-11-05, end: start + plus 2H
      createEventWithDate(3, now.plus({ days: 1 }), now.plus({ days: 1 }).plus({ hours: 2 })), // start: 2023-11-08, end: start + plus 2H
      createEventWithDate(4, now.plus({ days: 4 }), now.plus({ days: 4 }).plus({ hours: 2 })), // start: 2023-11-11, end: start + plus 2H
    ]

    it('returns all events when startDate and endDate are null', () => {
      const result = filterEvents(events, null, null)
      expect(result).toEqual(events)
    })

    it('returns empty array when startDate is after endDate', () => {
      const startDate = now.plus({ days: 2 })
      const endDate = now
      const result = filterEvents(events, startDate, endDate)
      expect(result).toEqual([])
    })

    it('filters events within the given date range', () => {
      const startDate = now.minus({ days: 3 })
      const endDate = now.plus({ days: 2 })

      const result = filterEvents(events, startDate, endDate)

      const expectedEvents = [events[1], events[2]]

      expect(result).toEqual(expectedEvents)
    })

    it('excludes events outside the given date range', () => {
      const startDate = now.plus({ days: 5 })
      const endDate = now.plus({ days: 10 })

      const result = filterEvents(events, startDate, endDate)

      expect(result).toEqual([])
    })

    it('includes events before the endDate when startDate is null', () => {
      const startDate = null
      const endDate = now

      const result = filterEvents(events, startDate, endDate)

      const expectedEvents = [events[0], events[1]]

      expect(result).toEqual(expectedEvents)
    })

    it('includes events after the startDate when endDate is null', () => {
      const startDate = now.plus({ days: 2 })
      const endDate = null

      const result = filterEvents(events, startDate, endDate)

      const expectedEvents = [events[3]]

      expect(result).toEqual(expectedEvents)
    })
  })

  describe('groupEventsByDate', () => {
    const getGroup = (groups: [DateGroupKey, EventModel[]][], key: DateGroupKey): EventModel[] =>
      groups.find(([groupKey]) => groupKey === key)?.[1] ?? []

    const createEventStartingAt = (start: string, rrule?: string) =>
      createEvent({
        date: createDate({
          startDate: DateTime.fromISO(start),
          endDate: null,
          recurrenceRule: rrule ? rrulestr(rrule) : null,
        }),
      })

    it('should group an event starting today into today', () => {
      const event = createEventStartingAt('2023-10-02T15:00:00.000+02:00')
      const groups = groupEventsByDate([event])
      expect(getGroup(groups, 'today')).toContain(event)
    })

    it('should group an event starting tomorrow into tomorrow', () => {
      const event = createEventStartingAt('2023-10-03T15:00:00.000+02:00')
      const groups = groupEventsByDate([event])
      expect(getGroup(groups, 'tomorrow')).toContain(event)
    })

    it('should group an event a few days out into next 7 days', () => {
      const event = createEventStartingAt('2023-10-07T15:00:00.000+02:00')
      const groups = groupEventsByDate([event])
      expect(getGroup(groups, 'nextSevenDays')).toContain(event)
    })

    it('should group an event a few weeks out into next 30 days', () => {
      const event = createEventStartingAt('2023-10-25T15:00:00.000+02:00')
      const groups = groupEventsByDate([event])
      expect(getGroup(groups, 'nextThirtyDays')).toContain(event)
    })

    it('should group an event beyond 30 days into further', () => {
      const event = createEventStartingAt('2023-12-01T15:00:00.000+02:00')
      const groups = groupEventsByDate([event])
      expect(getGroup(groups, 'further')).toContain(event)
    })

    it('should sort one-time events chronologically, then recurring chronologically', () => {
      const oneTimeEarly = createEventStartingAt('2023-10-02T10:00:00.000+02:00')
      const oneTimeLate = createEventStartingAt('2023-10-02T20:00:00.000+02:00')
      const recurringEarly = createEventStartingAt(
        '2023-10-02T08:00:00.000+02:00',
        'DTSTART:20230414T050000\nRRULE:FREQ=WEEKLY;BYDAY=MO',
      )
      const recurringLate = createEventStartingAt(
        '2023-10-02T22:00:00.000+02:00',
        'DTSTART:20230414T060000\nRRULE:FREQ=WEEKLY;BYDAY=MO',
      )

      const groups = groupEventsByDate([recurringLate, oneTimeLate, recurringEarly, oneTimeEarly])
      expect(getGroup(groups, 'today')).toEqual([oneTimeEarly, oneTimeLate, recurringEarly, recurringLate])
    })

    it('should group a recurring event by its next occurrence', () => {
      const recurring = createEventStartingAt(
        '2023-04-14T07:00:00.000+02:00',
        'DTSTART:20230414T050000\nRRULE:FREQ=WEEKLY;BYDAY=MO',
      )
      const groups = groupEventsByDate([recurring])
      expect(getGroup(groups, 'today')).toContain(recurring)
    })
  })
})
