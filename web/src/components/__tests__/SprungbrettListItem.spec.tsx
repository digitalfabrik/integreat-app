import React from 'react'

import { createSprungbrettJob } from 'shared/testing'

import { renderWithRouterAndTheme } from '../../testing/render'
import SprungbrettListItem from '../SprungbrettListItem'

describe('SprungbrettListItem', () => {
  const job = createSprungbrettJob({ title: 'WebDeveloper', url: 'http://awesome-jobs.domain' })

  it('should render a sprungbrett list item', () => {
    const { getByText } = renderWithRouterAndTheme(<SprungbrettListItem job={job} />)

    expect(getByText(job.title)).toBeTruthy()
    expect(getByText(job.title).closest('a')).toHaveAttribute('href', job.url)
    expect(getByText(job.location)).toBeTruthy()
  })
})
