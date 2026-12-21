import { useState } from 'react'
import {
  Box,
  Button,
  Chip,
  IconButton,
  LinearProgress,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import EventNoteIcon from '@mui/icons-material/EventNote'
import EventIcon from '@mui/icons-material/Event'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ReplayIcon from '@mui/icons-material/Replay'
import RepeatIcon from '@mui/icons-material/Repeat'
import type { Attempt, JournalEntry, Plan, Settings } from '../types'
import { C } from '../theme'
import { prettyDate, subjectColor } from '../utils'
import { EmptyState, GlowCard, SectionTitle } from '../components/ui'
import Planner from '../components/Planner'

export type JournalView = 'entries' | 'planner'

interface Props {
  entries: JournalEntry[]
  attempts: Attempt[]
  settings: Settings
  plans: Plan[]
  view: JournalView
  onView: (v: JournalView) => void
  onAdd: (attemptId: number | null) => void
  onToggle: (id: number, status: 'open' | 'revised') => void
  onDelete: (id: number) => void
  onSchedule: (entry: JournalEntry) => void
  onAddPlan: () => void
  onTogglePlan: (id: number, status: 'planned' | 'done') => void
  onDeletePlan: (id: number) => void
}

type StatusFilter = 'open' | 'revised' | 'all'

export default function Journal({
  entries,
  attempts,
  settings,
  plans,
  view,
  onView,
  onAdd,
  onToggle,
  onDelete,
  onSchedule,
  onAddPlan,
  onTogglePlan,
  onDeletePlan,
}: Props) {
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('open')

  const open = entries.filter((e) => e.status === 'open').length
  const revised = entries.length - open
  const pct = entries.length ? Math.round((revised / entries.length) * 100) : 0
  const openPlans = plans.filter((p) => p.status === 'planned').length

  const allSubjects = Array.from(new Set([...settings.subjects, ...entries.map((e) => e.subject)]))
  const usedSubjects = Array.from(new Set(entries.map((e) => e.subject)))

  const filtered = entries
    .filter(
      (e) =>
        (subjectFilter === 'all' || e.subject === subjectFilter) &&
        (statusFilter === 'all' || e.status === statusFilter),
    )
    .sort((a, b) => (a.status === b.status ? b.id - a.id : a.status === 'open' ? -1 : 1))

  // topics written up 2 or more times
  const counts = new Map<string, { label: string; n: number }>()
  entries.forEach((e) => {
    const key = e.topic.trim().toLowerCase()
    const cur = counts.get(key)
    counts.set(key, { label: cur?.label ?? e.topic.trim(), n: (cur?.n ?? 0) + 1 })
  })
  const recurring = Array.from(counts.values())
    .filter((t) => t.n >= 2)
    .sort((a, b) => b.n - a.n)
    .slice(0, 4)

  const cbtNumber = (id: number | null) => {
    if (id === null) return null
    const i = attempts.findIndex((a) => a.id === id)
    return i < 0 ? null : i + 1
  }

  const chipSx = (active: boolean, color: string) => ({
    fontWeight: 700,
    color: active ? '#03181F' : color,
    bgcolor: active ? color : 'rgba(255,255,255,0.05)',
    border: `1px solid ${active ? color : `${color}55`}`,
    '&:hover': { bgcolor: active ? color : 'rgba(255,255,255,0.09)' },
  })

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="h5">{view === 'entries' ? 'Mistake Journal' : 'Revision Planner'}</Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={view === 'entries' ? () => onAdd(null) : onAddPlan}
        >
          {view === 'entries' ? 'New entry' : 'Plan session'}
        </Button>
      </Stack>

      <ToggleButtonGroup
        exclusive
        size="small"
        value={view}
        onChange={(_, v: JournalView | null) => {
          if (v) onView(v)
        }}
        sx={{
          alignSelf: 'flex-start',
          '& .MuiToggleButton-root': {
            color: C.muted,
            borderColor: C.border,
            px: 1.5,
            gap: 0.75,
            textTransform: 'none',
            fontWeight: 700,
          },
          '& .Mui-selected': {
            color: `${C.cyan} !important`,
            backgroundColor: 'rgba(34,211,238,0.12) !important',
          },
        }}
      >
        <ToggleButton value="entries">
          <AutoStoriesIcon fontSize="small" />
          Entries
        </ToggleButton>
        <ToggleButton value="planner">
          <EventNoteIcon fontSize="small" />
          {`Planner${openPlans ? ` (${openPlans})` : ''}`}
        </ToggleButton>
      </ToggleButtonGroup>

      {view === 'planner' && (
        <Planner plans={plans} settings={settings} onToggle={onTogglePlan} onDelete={onDeletePlan} />
      )}

      {view === 'entries' && entries.length === 0 && (
        <EmptyState
          icon={<AutoStoriesIcon />}
          title="Your journal is empty"
          text="After a CBT, note the topic that tripped you up and what you'll do about it."
        />
      )}

      {view === 'entries' && entries.length > 0 && (
        <>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <GlowCard glow={C.amber}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', color: C.amber }}>
                To revise
              </Typography>
              <Typography sx={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{open}</Typography>
            </GlowCard>
            <GlowCard glow={C.lime}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', color: C.lime }}>
                Revised
              </Typography>
              <Typography sx={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{revised}</Typography>
              <LinearProgress
                variant="determinate"
                value={pct}
                sx={{
                  mt: 1,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: 'rgba(255,255,255,0.08)',
                  '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: C.lime },
                }}
              />
            </GlowCard>
          </Box>

          {recurring.length > 0 && (
            <GlowCard glow={C.pink}>
              <SectionTitle icon={<RepeatIcon />} title="Recurring topics" />
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                {recurring.map((t) => (
                  <Chip
                    key={t.label}
                    label={`${t.label} ×${t.n}`}
                    sx={{
                      fontWeight: 700,
                      color: C.pink,
                      bgcolor: 'rgba(244,114,182,0.12)',
                      border: '1px solid rgba(244,114,182,0.35)',
                    }}
                  />
                ))}
              </Stack>
            </GlowCard>
          )}

          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
            {(['open', 'revised', 'all'] as StatusFilter[]).map((s) => (
              <Chip
                key={s}
                clickable
                label={s === 'open' ? 'To revise' : s === 'revised' ? 'Revised' : 'All'}
                onClick={() => setStatusFilter(s)}
                sx={chipSx(statusFilter === s, C.cyan)}
              />
            ))}
            <Box sx={{ width: '1px', bgcolor: C.border, mx: 0.5 }} />
            <Chip
              clickable
              label="All subjects"
              onClick={() => setSubjectFilter('all')}
              sx={chipSx(subjectFilter === 'all', C.teal)}
            />
            {usedSubjects.map((s) => (
              <Chip
                key={s}
                clickable
                label={s}
                onClick={() => setSubjectFilter(s)}
                sx={chipSx(subjectFilter === s, subjectColor(allSubjects, s))}
              />
            ))}
          </Stack>

          {filtered.length === 0 && (
            <Typography sx={{ color: C.muted, textAlign: 'center', py: 3 }}>
              Nothing matches these filters.
            </Typography>
          )}

          {filtered.map((e) => {
            const color = subjectColor(allSubjects, e.subject)
            const n = cbtNumber(e.attempt_id)
            const done = e.status === 'revised'
            return (
              <GlowCard key={e.id} glow={done ? C.lime : color}>
                <Box sx={{ opacity: done ? 0.75 : 1 }}>
                  <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 0.75 }}>
                        <Chip
                          size="small"
                          label={e.subject}
                          sx={{
                            fontWeight: 700,
                            color,
                            bgcolor: 'rgba(255,255,255,0.05)',
                            border: `1px solid ${color}55`,
                          }}
                        />
                        {n !== null && (
                          <Chip
                            size="small"
                            label={`CBT #${String(n).padStart(2, '0')}`}
                            sx={{ fontWeight: 700, color: C.muted, bgcolor: 'rgba(255,255,255,0.05)' }}
                          />
                        )}
                        {done && (
                          <Chip
                            size="small"
                            icon={<CheckCircleIcon />}
                            label="Revised"
                            sx={{
                              fontWeight: 700,
                              color: C.lime,
                              bgcolor: 'rgba(163,230,53,0.12)',
                              '& .MuiChip-icon': { color: C.lime },
                            }}
                          />
                        )}
                      </Stack>
                      <Typography sx={{ fontSize: 18, fontWeight: 800 }}>{e.topic}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: 12, color: C.muted, whiteSpace: 'nowrap' }}>
                      {prettyDate(e.created_on)}
                    </Typography>
                  </Stack>

                  {e.problem && (
                    <Box sx={{ mt: 1.25 }}>
                      <Typography sx={{ fontSize: 11, fontWeight: 800, color: C.amber, textTransform: 'uppercase' }}>
                        Problem
                      </Typography>
                      <Typography sx={{ fontSize: 14 }}>{e.problem}</Typography>
                    </Box>
                  )}
                  {e.action && (
                    <Box sx={{ mt: 1.25 }}>
                      <Typography sx={{ fontSize: 11, fontWeight: 800, color: C.lime, textTransform: 'uppercase' }}>
                        Action
                      </Typography>
                      <Typography sx={{ fontSize: 14 }}>{e.action}</Typography>
                    </Box>
                  )}
                </Box>

                <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 2 }}>
                  <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={done ? <ReplayIcon /> : <CheckCircleIcon />}
                      onClick={() => onToggle(e.id, done ? 'open' : 'revised')}
                      sx={{ color: done ? C.muted : C.lime, borderColor: done ? C.border : 'rgba(163,230,53,0.5)' }}
                    >
                      {done ? 'Reopen' : 'Mark revised'}
                    </Button>
                    {!done && (
                      <Button
                        size="small"
                        startIcon={<EventIcon />}
                        onClick={() => onSchedule(e)}
                        sx={{ color: C.cyan }}
                      >
                        Schedule revision
                      </Button>
                    )}
                  </Stack>
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => onDelete(e.id)} sx={{ color: C.danger }}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </GlowCard>
            )
          })}
        </>
      )}
    </Stack>
  )
}