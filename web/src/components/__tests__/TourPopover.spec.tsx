import { fireEvent } from '@testing-library/react'
import React from 'react'

import { TOUR_VISIBLE_STORAGE_KEY } from '../../hooks/useLocalStorage'
import { renderWithTheme } from '../../testing/render'
import { TourStepType } from '../../utils/tourSteps'
import TourPopover from '../TourPopover'

describe('TourPopover', () => {
  const setCurrentStep = jest.fn()
  const setIsOpen = jest.fn()

  const steps: TourStepType[] = [
    { selector: '#first', position: 'bottom', content: <span>First step</span> },
    { selector: '#second', position: 'right', content: <span>Second step</span> },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
  })

  const renderPopover = (currentStep: number) =>
    renderWithTheme(<TourPopover {...{ steps, currentStep, setCurrentStep, setIsOpen }} />)

  it('should render the content and the progress of the current step', () => {
    const { getByText, getByLabelText } = renderPopover(0)

    expect(getByText('First step')).toBeTruthy()
    expect(getByLabelText('tour:progress [1,2]')).toHaveTextContent('1/2')
  })

  it('should navigate to the next step', () => {
    const { getByText } = renderPopover(0)

    fireEvent.click(getByText('common:actions.next'))

    expect(setCurrentStep).toHaveBeenCalledWith(1)
  })

  it('should navigate to the previous step', () => {
    const { getByText } = renderPopover(1)

    fireEvent.click(getByText('common:actions.previous'))

    expect(setCurrentStep).toHaveBeenCalledWith(0)
  })

  it('should not show the back button on the first step', () => {
    const { queryByText } = renderPopover(0)

    expect(queryByText('common:actions.previous')).toBeNull()
  })

  it('should advance past the last step to finish the tour', () => {
    const { getByText } = renderPopover(1)

    fireEvent.click(getByText('common:actions.next'))

    expect(setCurrentStep).toHaveBeenCalledWith(steps.length)
    expect(setIsOpen).not.toHaveBeenCalled()
  })

  it('should focus the step content once the popover stopped moving', () => {
    const { getByRole, getByText } = renderWithTheme(
      <div className='reactour__popover' role='region'>
        <TourPopover {...{ steps, currentStep: 0, setCurrentStep, setIsOpen }} />
      </div>,
    )

    fireEvent.transitionEnd(getByText('common:actions.next'))
    expect(getByRole('group')).not.toHaveFocus()

    fireEvent.transitionEnd(getByRole('region'))
    expect(getByRole('group')).toHaveFocus()
  })

  it('should close the tour and not offer it again', () => {
    const { getByLabelText } = renderPopover(0)

    fireEvent.click(getByLabelText('common:actions.close'))

    expect(setIsOpen).toHaveBeenCalledWith(false)
    expect(localStorage.getItem(TOUR_VISIBLE_STORAGE_KEY)).toBe('false')
  })
})
