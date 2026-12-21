import { useState } from 'react'
import { Box, Button, ButtonBase, Chip, IconButton, Stack, Typography } from '@mui/material'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import FlagIcon from '@mui/icons-material/Flag'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import EventBusyIcon from '@mui/icons-material/EventBusy'
import type { Attempt, JournalEntry, Plan, Settings } from '../types'
import { C } from '../theme'
import { fmtDate, prettyDate, todayStr } from '../utils'
import { GlowCard } from './ui'

interface Props {
  attempts: Attempt[]
  checkins: string[]
  journal: JournalEntry[]
  plans: Plan[]
  settings: Settings
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function Dot({ color, size = 6 }: { color: string; size?: number }) {
  return <Box sx={{ width: size, height: size, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
}

function Tile({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: '16px',
        bgcolor: 'rgba(255,255,255,0.04)',
        border: `1px solid ${C.border}`,
      }}
    >
      <Typography sx={{ fontSize: 11, fontWeight: 800, color, textTransform: 'uppercase', letterSpacing: 0.6 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1 }}>{value}</Typography>
    </Box>
  )
}

export default function CbtCalendar({ attempts, checkins, journal, plans, settings }: Props) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selected, setSelected] = useState<string | null>(todayStr())

  const today = todayStr()
  const checkSet = new Set(checkins)

  const byDay = new Map<string, Attempt[]>()
  attempts.forEach((a) => byDay.set(a.taken_on, [...(byDay.get(a.taken_on) ?? []), a]))

  const journalByDay = new Map<string, JournalEntry[]>()
  journal.forEach((j) => journalByDay.set(j.created_on, [...(journalByDay.get(j.created_on) ?? []), j]))

  const plansByDay = new Map<string, Plan[]>()
  plans.forEach((p) => plansByDay.set(p.planned_on, [...(plansByDay.get(p.planned_on) ?? []), p]))

  const activity = [...checkins, ...attempts.map((a) => a.taken_on)].sort()
  const first = activity.length ? activity[0] : null

  const isMissed = (d: string) =>
    first !== null && d >= first && d < today && !checkSet.has(d) && !byDay.has(d)

  // month grid (Monday first)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const cells: (string | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => fmtDate(new Date(year, month, i + 1))),
  ]
  const monthDays = cells.filter((c): c is string => c !== null)

  const cbtCount = monthDays.reduce((s, d) => s + (byDay.get(d)?.length ?? 0), 0)
  const checkCount = monthDays.filter((d) => checkSet.has(d)).length
  const missedCount = monthDays.filter(isMissed).length

  const title = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  function shift(delta: number) {
    const d = new Date(year, month + delta, 1)
    setYear(d.getFullYear())
    setMonth(d.getMonth())
  }

  function goToday() {
    const d = new Date()
    setYear(d.getFullYear())
    setMonth(d.getMonth())
    setSelected(todayStr())
  }

  const selAttempts = selected ? (byDay.get(selected) ?? []) : []
  const selJournal = selected ? (journalByDay.get(selected) ?? []) : []
  const selPlans = selected ? (plansByDay.get(selected) ?? []) : []
  const selChecked = selected ? checkSet.has(selected) : false
  const selMissed = selected ? isMissed(selected) : false

  return (
    <Stack spacing={2.5}>
      <GlowCard glow={C.teal}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <IconButton onClick={() => shift(-1)} aria-label="Previous month" size="small">
              <ChevronLeftIcon />
            </IconButton>
            <Typography sx={{ fontWeight: 800, fontSize: 18, minWidth: 140, textAlign: 'center' }}>{title}</Typography>
            <IconButton onClick={() => shift(1)} aria-label="Next month" size="small">
              <ChevronRightIcon />
            </IconButton>
          </Stack>
          <Button size="small" onClick={goToday} sx={{ color: C.cyan, fontWeight: 700 }}>
            Today
          </Button>
        </Stack>

        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', mb: 2 }}>
          <Tile label="CBTs" value={cbtCount} color={C.cyan} />
          <Tile label="Check-ins" value={checkCount} color={C.lime} />
          <Tile label="Missed" value={missedCount} color={C.danger} />
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 0.75, mb: 0.75 }}>
          {WEEKDAYS.map((w) => (
            <Typography key={w} sx={{ textAlign: 'center', fontSize: 11, fontWeight: 800, color: C.muted }}>
              {w}
            </Typography>
          ))}
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 0.75 }}>
          {cells.map((d, i) => {
            if (d === null) return <Box key={`blank-${i}`} />

            const hasCbt = byDay.has(d)
            const checked = checkSet.has(d)
            const missed = isMissed(d)
            const hasPlan = plansByDay.has(d)
            const future = d > today
            const isToday = d === today
            const isSel = d === selected
            const isExam = d === settings.exam_date

            const bg = hasCbt
              ? 'rgba(34,211,238,0.16)'
              : checked
                ? 'rgba(163,230,53,0.10)'
                : missed
                  ? 'rgba(251,113,133,0.08)'
                  : 'rgba(255,255,255,0.03)'

            const border = isSel
              ? `2px solid ${C.cyan}`
              : isToday
                ? '2px solid rgba(255,255,255,0.55)'
                : '1px solid rgba(255,255,255,0.05)'

            return (
              <ButtonBase
                key={d}
                onClick={() => setSelected(d)}
                sx={{
                  aspectRatio: '1',
                  borderRadius: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.5,
                  position: 'relative',
                  bgcolor: bg,
                  border,
                  opacity: future && !hasPlan ? 0.45 : 1,
                  fontFamily: 'inherit',
                }}
              >
                <Typography sx={{ fontSize: 14, fontWeight: isToday ? 800 : 600 }}>{Number(d.slice(8))}</Typography>
                <Stack direction="row" sx={{ gap: 0.4, height: 6 }}>
                  {hasCbt && <Dot color={C.cyan} />}
                  {checked && <Dot color={C.lime} />}
                  {hasPlan && <Dot color={C.amber} />}
                  {missed && <Dot color={C.danger} />}
                </Stack>
                {isExam && (
                  <FlagIcon sx={{ position: 'absolute', top: 2, right: 2, fontSize: 14, color: C.amber }} />
                )}
              </ButtonBase>
            )
          })}
        </Box>

        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2, mt: 2, color: C.muted }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Dot color={C.cyan} size={8} />
            <Typography sx={{ fontSize: 12 }}>CBT</Typography>
          </Stack>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Dot color={C.lime} size={8} />
            <Typography sx={{ fontSize: 12 }}>Checked in</Typography>
          </Stack>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Dot color={C.amber} size={8} />
            <Typography sx={{ fontSize: 12 }}>Revision</Typography>
          </Stack>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Dot color={C.danger} size={8} />
            <Typography sx={{ fontSize: 12 }}>Missed</Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
            <FlagIcon sx={{ fontSize: 14, color: C.amber }} />
            <Typography sx={{ fontSize: 12 }}>Exam day</Typography>
          </Stack>
        </Stack>
      </GlowCard>

      {selected && (
        <GlowCard glow={C.cyan}>
          <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
            <Typography sx={{ fontWeight: 800, fontSize: 17, mr: 0.5 }}>{prettyDate(selected)}</Typography>
            {selected === settings.exam_date && (
              <Chip
                size="small"
                icon={<FlagIcon />}
                label="Exam day"
                sx={{
                  fontWeight: 700,
                  color: C.amber,
                  bgcolor: 'rgba(251,191,36,0.12)',
                  '& .MuiChip-icon': { color: C.amber },
                }}
              />
            )}
            {selChecked && (
              <Chip
                size="small"
                icon={<CheckCircleIcon />}
                label="Checked in"
                sx={{
                  fontWeight: 700,
                  color: C.lime,
                  bgcolor: 'rgba(163,230,53,0.12)',
                  '& .MuiChip-icon': { color: C.lime },
                }}
              />
            )}
            {selMissed && (
              <Chip
                size="small"
                icon={<EventBusyIcon />}
                label="Missed"
                sx={{
                  fontWeight: 700,
                  color: C.danger,
                  bgcolor: 'rgba(251,113,133,0.12)',
                  '& .MuiChip-icon': { color: C.danger },
                }}
              />
            )}
          </Stack>

          {selAttempts.length === 0 && selJournal.length === 0 && selPlans.length === 0 && (
            <Typography sx={{ color: C.muted }}>
              {selected > today ? 'Nothing planned for this day.' : 'Nothing logged on this day.'}
            </Typography>
          )}

          <Stack spacing={1.5}>
            {selAttempts.map((a) => {
              const n = attempts.findIndex((x) => x.id === a.id) + 1
              return (
                <Box key={a.id}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <Typography sx={{ fontWeight: 800 }}>
                      CBT #{String(n).padStart(2, '0')}
                      {a.label ? ` • ${a.label}` : ''}
                    </Typography>
                    <Typography sx={{ fontWeight: 800, color: C.cyan }}>
                      {a.total}
                      <Box component="span" sx={{ color: C.muted, fontWeight: 600 }}>
                        {' '}
                        / 400
                      </Box>
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 13, color: C.muted }}>
                    {Object.entries(a.scores)
                      .map(([s, v]) => `${s} ${v}`)
                      .join(' • ')}
                  </Typography>
                </Box>
              )
            })}

            {selPlans.length > 0 && (
              <Box>
                <Typography
                  sx={{ fontSize: 11, fontWeight: 800, color: C.amber, textTransform: 'uppercase', mb: 0.5 }}
                >
                  Revision
                </Typography>
                {selPlans.map((p) => (
                  <Typography key={p.id} sx={{ fontSize: 14 }}>
                    {p.status === 'done' ? '✓ ' : ''}
                    {p.subject} • {p.topic}
                  </Typography>
                ))}
              </Box>
            )}

            {selJournal.length > 0 && (
              <Box>
                <Typography
                  sx={{ fontSize: 11, fontWeight: 800, color: C.pink, textTransform: 'uppercase', mb: 0.5 }}
                >
                  Journal entries
                </Typography>
                {selJournal.map((j) => (
                  <Typography key={j.id} sx={{ fontSize: 14 }}>
                    {j.subject} • {j.topic}
                  </Typography>
                ))}
              </Box>
            )}
          </Stack>
        </GlowCard>
      )}
    </Stack>
  )
}