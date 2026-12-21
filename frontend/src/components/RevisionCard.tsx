import { Box, Button, Chip, IconButton, Stack, Typography } from '@mui/material'
import EventNoteIcon from '@mui/icons-material/EventNote'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'
import AddIcon from '@mui/icons-material/Add'
import type { Plan, Settings } from '../types'
import { C } from '../theme'
import { subjectColor } from '../utils'
import { dueBuckets } from '../planner'
import { GlowCard, SectionTitle } from './ui'

interface Props {
  plans: Plan[]
  settings: Settings
  onToggle: (id: number, status: 'planned' | 'done') => void
  onPlan: () => void
  onOpenPlanner: () => void
}

export default function RevisionCard({ plans, settings, onToggle, onPlan, onOpenPlanner }: Props) {
  const { overdue, today } = dueBuckets(plans)
  const due = [...overdue, ...today]
  const shown = due.slice(0, 4)
  const allSubjects = Array.from(new Set([...settings.subjects, ...plans.map((p) => p.subject)]))

  return (
    <GlowCard glow={C.amber}>
      <SectionTitle icon={<EventNoteIcon />} title="Revision today" action={{ label: 'Planner', onClick: onOpenPlanner }} />

      {due.length === 0 ? (
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
          <Typography sx={{ color: C.muted }}>Nothing due today.</Typography>
          <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={onPlan} sx={{ color: C.cyan }}>
            Plan a session
          </Button>
        </Stack>
      ) : (
        <Stack spacing={1}>
          {shown.map((p) => {
            const color = subjectColor(allSubjects, p.subject)
            const late = p.planned_on < today[0]?.planned_on || overdue.includes(p)
            return (
              <Stack key={p.id} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <IconButton
                  size="small"
                  aria-label="Mark done"
                  onClick={() => onToggle(p.id, 'done')}
                  sx={{ color: C.muted }}
                >
                  <RadioButtonUncheckedIcon />
                </IconButton>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography sx={{ fontWeight: 700 }} noWrap>
                    {p.topic}
                  </Typography>
                  <Typography sx={{ fontSize: 12, color }}>{p.subject}</Typography>
                </Box>
                {late && (
                  <Chip
                    size="small"
                    label="Overdue"
                    sx={{ fontWeight: 700, color: C.danger, bgcolor: 'rgba(251,113,133,0.12)' }}
                  />
                )}
              </Stack>
            )
          })}
          {due.length > shown.length && (
            <Typography sx={{ fontSize: 13, color: C.muted }}>+{due.length - shown.length} more in the planner</Typography>
          )}
        </Stack>
      )}
    </GlowCard>
  )
}