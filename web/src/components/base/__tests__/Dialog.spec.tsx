import React from 'react'

import { renderWithRouterAndTheme } from '../../../testing/render'
import Layout from '../../Layout'
import Dialog from '../Dialog'

jest.mock('../../../hooks/useDimensions')

describe('Dialog', () => {
  it('should stay accessible if rendered together with the layout', () => {
    const DialogInLayout = () => (
      <Layout fitScreen>
        <Dialog title='Chat' close={jest.fn()}>
          <div>Dialog content</div>
        </Dialog>
      </Layout>
    )
    const { getByRole, rerender } = renderWithRouterAndTheme(<DialogInLayout />)
    rerender(<DialogInLayout />)

    expect(getByRole('dialog')).toHaveTextContent('Dialog content')
  })
})
