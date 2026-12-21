import { useState } from 'react'
import {
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import HistoryIcon from '@mui/icons-material/History'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import ViewListIcon from '@mui/icons-material/ViewList'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import type { Attempt, JournalEntry, Plan, Settings } from '../types'
import { C } from '../theme'
import { prettyDate, subjectColor } from '../utils'
import { EmptyState, GlowCard } from '../components/ui'
import CbtCalendar from '../components/CbtCalendar'

interface Props {
  attempts: Attempt[]
  settings: Settings
  checkins: string[]
  journal: JournalEntry[]
  plans: Plan[]
  onDelete: (id: number) => void
  onJournal: (attemptId: number) => void
}

type View = 'list' | 'calendar'

export default function History({ attempts, settings, checkins, journal, plans, onDelete, onJournal }: Props) {
  const [view, setView] = useState<View>('list')

  const allSubjects = Array.from(new Set([...settings.subjects, ...attempts.flatMap((a) => Object.keys(a.scores))]))
  const rows = attempts.map((a, i) => ({ a, n: i + 1 })).reverse()

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h5">History</Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={view}
          onChange={(_, v: View | null) => {
            if (v) setView(v)
          }}
          sx={{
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
          <ToggleButton value="list">
            <ViewListIcon fontSize="small" />
            List
          </ToggleButton>
          <ToggleButton value="calendar">
            <CalendarMonthIcon fontSize="small" />
            Calendar
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {view === 'calendar' && (
        <CbtCalendar attempts={attempts} checkins={checkins} journal={journal} plans={plans} settings={settings} />
      )}

      {view === 'list' && attempts.length === 0 && (
        <EmptyState
          icon={<HistoryIcon />}
          title="No attempts yet"
          text="Tap the plus button to log your first CBT."
        />
      )}

      {view === 'list' &&
        rows.map(({ a, n }) => {
          const hit = a.total >= settings.target
          return (
            <GlowCard key={a.id} glow={hit ? C.lime : C.cyan}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography sx={{ fontWeight: 800 }}>
                    CBT #{String(n).padStart(2, '0')}
                    {a.label ? ` • ${a.label}` : ''}
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: C.muted }}>{prettyDate(a.taken_on)}</Typography>
                </Box>
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                  <Typography sx={{ fontSize: 26, fontWeight: 800, color: hit ? C.lime : C.cyan }}>
                    {a.total}
                    <Box component="span" sx={{ fontSize: 14, color: C.muted, fontWeight: 600 }}>
                      {' '}
                      / 400
                    </Box>
                  </Typography>
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => onDelete(a.id)} sx={{ color: C.danger }}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>

              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
                {allSubjects
                  .filter((s) => a.scores[s] !== undefined)
                  .map((s) => {
                    const color = subjectColor(allSubjects, s)
                    return (
                      <Chip
                        key={s}
                        size="small"
                        label={`${s} ${a.scores[s]}`}
                        sx={{
                          fontWeight: 700,
                          color,
                          bgcolor: 'rgba(255,255,255,0.05)',
                          border: `1px solid ${color}55`,
                        }}
                      />
                    )
                  })}
              </Stack>

              {a.notes && <Typography sx={{ mt: 1.5, fontSize: 14, color: C.muted }}>{a.notes}</Typography>}

              <Button
                size="small"
                startIcon={<AutoStoriesIcon />}
                onClick={() => onJournal(a.id)}
                sx={{ mt: 1.5, color: C.cyan }}
              >
                Add to journal
              </Button>
            </GlowCard>
          )
        })}
    </Stack>
  )
}