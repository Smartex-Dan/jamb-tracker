import { useState, type ReactNode } from 'react'
import { Box, Button, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material'
import EventNoteIcon from '@mui/icons-material/EventNote'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ReplayIcon from '@mui/icons-material/Replay'
import type { Plan, Settings } from '../types'
import { C } from '../theme'
import { subjectColor } from '../utils'
import { dueBuckets, relativeDay } from '../planner'
import { EmptyState, GlowCard } from './ui'

interface Props {
  plans: Plan[]
  settings: Settings
  onToggle: (id: number, status: 'planned' | 'done') => void
  onDelete: (id: number) => void
}

type Filter = 'upcoming' | 'done' | 'all'

function Group({ label, color, children }: { label: string; color: string; children: ReactNode }) {
  return (
    <Stack spacing={1.5}>
      <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.8, textTransform: 'uppercase', color }}>
        {label}
      </Typography>
      {children}
    </Stack>
  )
}

function PlanCard({
  plan,
  allSubjects,
  overdue,
  onToggle,
  onDelete,
}: {
  plan: Plan
  allSubjects: string[]
  overdue: boolean
  onToggle: Props['onToggle']
  onDelete: Props['onDelete']
}) {
  const color = subjectColor(allSubjects, plan.subject)
  const done = plan.status === 'done'

  return (
    <GlowCard glow={done ? C.lime : overdue ? C.danger : color}>
      <Box sx={{ opacity: done ? 0.75 : 1 }}>
        <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 0.75 }}>
          <Chip
            size="small"
            label={plan.subject}
            sx={{ fontWeight: 700, color, bgcolor: 'rgba(255,255,255,0.05)', border: `1px solid ${color}55` }}
          />
          <Chip
            size="small"
            label={relativeDay(plan.planned_on)}
            sx={{
              fontWeight: 700,
              color: overdue ? C.danger : C.muted,
              bgcolor: overdue ? 'rgba(251,113,133,0.12)' : 'rgba(255,255,255,0.05)',
            }}
          />
        </Stack>
        <Typography sx={{ fontSize: 18, fontWeight: 800 }}>{plan.topic}</Typography>
        {plan.note && <Typography sx={{ fontSize: 14, color: C.muted, mt: 0.5 }}>{plan.note}</Typography>}
      </Box>

      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 2 }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={done ? <ReplayIcon /> : <CheckCircleIcon />}
          onClick={() => onToggle(plan.id, done ? 'planned' : 'done')}
          sx={{ color: done ? C.muted : C.lime, borderColor: done ? C.border : 'rgba(163,230,53,0.5)' }}
        >
          {done ? 'Undo' : 'Mark done'}
        </Button>
        <Tooltip title="Delete">
          <IconButton size="small" onClick={() => onDelete(plan.id)} sx={{ color: C.danger }}>
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </GlowCard>
  )
}

export default function Planner({ plans, settings, onToggle, onDelete }: Props) {
  const [filter, setFilter] = useState<Filter>('upcoming')

  if (plans.length === 0) {
    return (
      <EmptyState
        icon={<EventNoteIcon />}
        title="No revision planned"
        text="Plan a session, or schedule one from a journal entry."
      />
    )
  }

  const allSubjects = Array.from(new Set([...settings.subjects, ...plans.map((p) => p.subject)]))
  const { overdue, today, later } = dueBuckets(plans)
  const done = plans
    .filter((p) => p.status === 'done')
    .sort((a, b) => b.planned_on.localeCompare(a.planned_on) || b.id - a.id)

  const showUpcoming = filter !== 'done'
  const showDone = filter !== 'upcoming'
  const shown = (showUpcoming ? overdue.length + today.length + later.length : 0) + (showDone ? done.length : 0)

  const chipSx = (active: boolean) => ({
    fontWeight: 700,
    color: active ? '#03181F' : C.cyan,
    bgcolor: active ? C.cyan : 'rgba(255,255,255,0.05)',
    border: `1px solid ${active ? C.cyan : `${C.cyan}55`}`,
    '&:hover': { bgcolor: active ? C.cyan : 'rgba(255,255,255,0.09)' },
  })

  const card = (p: Plan, isOverdue: boolean) => (
    <PlanCard
      key={p.id}
      plan={p}
      allSubjects={allSubjects}
      overdue={isOverdue}
      onToggle={onToggle}
      onDelete={onDelete}
    />
  )

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
        {(['upcoming', 'done', 'all'] as Filter[]).map((f) => (
          <Chip
            key={f}
            clickable
            label={f === 'upcoming' ? 'Upcoming' : f === 'done' ? 'Done' : 'All'}
            onClick={() => setFilter(f)}
            sx={chipSx(filter === f)}
          />
        ))}
      </Stack>

      {showUpcoming && overdue.length > 0 && (
        <Group label="Overdue" color={C.danger}>
          {overdue.map((p) => card(p, true))}
        </Group>
      )}
      {showUpcoming && today.length > 0 && (
        <Group label="Today" color={C.cyan}>
          {today.map((p) => card(p, false))}
        </Group>
      )}
      {showUpcoming && later.length > 0 && (
        <Group label="Coming up" color={C.amber}>
          {later.map((p) => card(p, false))}
        </Group>
      )}
      {showDone && done.length > 0 && (
        <Group label="Done" color={C.lime}>
          {done.map((p) => card(p, false))}
        </Group>
      )}

      {shown === 0 && (
        <Typography sx={{ color: C.muted, textAlign: 'center', py: 3 }}>Nothing here yet.</Typography>
      )}
    </Stack>
  )
}