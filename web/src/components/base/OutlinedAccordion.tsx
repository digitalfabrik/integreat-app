import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import Accordion, { AccordionProps } from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary, { accordionSummaryClasses } from '@mui/material/AccordionSummary'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'
import React, { ReactElement, ReactNode } from 'react'

const StyledAccordionSummary = styled(AccordionSummary)({
  padding: 24,
  alignItems: 'flex-start',

  [`& .${accordionSummaryClasses.content}`]: {
    margin: 0,
  },
})

const StyledAccordionDetails = styled(AccordionDetails)({
  padding: 24,
  paddingTop: 0,
})

type OutlinedAccordionProps = Pick<AccordionProps, 'expanded' | 'defaultExpanded' | 'onChange'> & {
  id: string
  title: string
  description?: string
  chip?: ReactElement
  children: ReactNode
}

const OutlinedAccordion = ({
  id,
  title,
  description,
  chip,
  children,
  ...accordionProps
}: OutlinedAccordionProps): ReactElement => (
  <Accordion
    variant='outlined'
    disableGutters
    slotProps={{ heading: { component: 'h2' } }}
    sx={{ borderRadius: 1 }}
    {...accordionProps}>
    <StyledAccordionSummary id={`${id}-header`} aria-controls={`${id}-content`} expandIcon={<ExpandMoreIcon />}>
      <Stack sx={{ gap: 1 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: { xs: 'flex-start', sm: 'center' } }}>
          <Typography variant='subtitle1'>{title}</Typography>
          {chip}
        </Stack>
        <Typography variant='body2'>{description}</Typography>
      </Stack>
    </StyledAccordionSummary>
    <StyledAccordionDetails>{children}</StyledAccordionDetails>
  </Accordion>
)

export default OutlinedAccordion
