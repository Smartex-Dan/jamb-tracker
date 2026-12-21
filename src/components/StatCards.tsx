import type { ReactNode } from 'react'
import { Box, Button, Chip, LinearProgress, Stack, Typography } from '@mui/material'
import BarChartIcon from '@mui/icons-material/BarChart'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium'
import TrackChangesIcon from '@mui/icons-material/TrackChanges'
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import RemoveIcon from '@mui/icons-material/Remove'
import type { Attempt, Settings } from '../types'
import { C } from '../theme'
import { averageInfo, currentStreak, todayStr } from '../utils'
import { GlowCard } from './ui'

interface Props {
  attempts: Attempt[]
  settings: Settings
  checkins: string[]
  onCheckIn: () => void
}

function Head({ icon, label, color }: { icon: ReactNode; label: string; color: string }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
      <Box sx={{ color, display: 'flex' }}>{icon}</Box>
      <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.8, textTransform: 'uppercase' }}>
        {label}
      </Typography>
    </Stack>
  )
}

function Big({ value, of }: { value: ReactNode; of?: string }) {
  return (
    <Typography component="div" sx={{ fontSize: { xs: 30, sm: 36 }, fontWeight: 800, lineHeight: 1.1 }}>
      {value}
      {of && (
        <Box component="span" sx={{ fontSize: 18, color: C.muted, fontWeight: 600, ml: 0.75 }}>
          {of}
        </Box>
      )}
    </Typography>
  )
}

export default function StatCards({ attempts, settings, checkins, onCheckIn }: Props) {
  const info = averageInfo(attempts)
  const latest = attempts[attempts.length - 1]
  const best = attempts.length ? Math.max(...attempts.map((a) => a.total)) : null
  const pct =
    info.avg !== null && settings.target > 0 ? Math.min(100, Math.round((info.avg / settings.target) * 100)) : 0
  const left = info.avg !== null ? settings.target - info.avg : null

  // a day counts toward the streak if you checked in OR logged a CBT
  const activeDays = [...checkins, ...attempts.map((a) => a.taken_on)]
  const streak = currentStreak(activeDays)
  const activeToday = activeDays.includes(todayStr())
  const checkedToday = checkins.includes(todayStr())

  const deltaColor = info.delta === null ? C.muted : info.delta > 0 ? C.lime : info.delta < 0 ? C.danger : C.muted
  const DeltaIcon = info.delta === null || info.delta === 0 ? RemoveIcon : info.delta > 0 ? ArrowUpwardIcon : ArrowDownwardIcon

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
      }}
    >
      <GlowCard glow={C.teal}>
        <Head icon={<BarChartIcon />} label="Current average" color={C.teal} />
        <Big value={info.avg ?? '—'} of="/ 400" />
        {info.delta !== null && (
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: deltaColor, mt: 0.5 }}>
            <DeltaIcon sx={{ fontSize: 16 }} />
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
              {Math.abs(info.delta)} {info.label}
            </Typography>
          </Stack>
        )}
      </GlowCard>

      <GlowCard glow={C.amber}>
        <Head icon={<EmojiEventsIcon />} label="Personal best" color={C.amber} />
        <Big value={best ?? '—'} of="/ 400" />
        {best !== null && latest && latest.total === best && (
          <Chip
            size="small"
            icon={<WorkspacePremiumIcon />}
            label="Your record!"
            sx={{
              mt: 0.75,
              fontWeight: 700,
              color: C.amber,
              bgcolor: 'rgba(251,191,36,0.14)',
              border: '1px solid rgba(251,191,36,0.4)',
              '& .MuiChip-icon': { color: C.amber },
            }}
          />
        )}
      </GlowCard>

      <GlowCard glow={C.cyan}>
        <Head icon={<TrackChangesIcon />} label="Target progress" color={C.cyan} />
        <Big value={`${pct}%`} />
        <LinearProgress
          variant="determinate"
          value={pct}
          sx={{
            my: 1,
            height: 8,
            borderRadius: 4,
            bgcolor: 'rgba(255,255,255,0.08)',
            '& .MuiLinearProgress-bar': { borderRadius: 4, background: 'linear-gradient(90deg,#14B8A6,#22D3EE)' },
          }}
        />
        <Typography sx={{ fontSize: 13, color: C.muted }}>
          {left === null ? 'Log a CBT to start' : left <= 0 ? 'Target reached' : `${left} points left`}
        </Typography>
      </GlowCard>

      <GlowCard glow={C.lime}>
        <Head icon={<LocalFireDepartmentIcon />} label="Daily streak" color={C.amber} />
        <Big value={streak} />
        <Typography sx={{ fontSize: 13, color: C.muted, mb: 0.75 }}>Days active</Typography>
        {activeToday ? (
          <Chip
            size="small"
            icon={<CheckCircleIcon />}
            label={checkedToday ? 'Checked in' : 'Active today'}
            sx={{
              fontWeight: 700,
              color: C.lime,
              bgcolor: 'rgba(163,230,53,0.12)',
              border: '1px solid rgba(163,230,53,0.35)',
              '& .MuiChip-icon': { color: C.lime },
            }}
          />
        ) : (
          <Button variant="contained" size="small" startIcon={<CheckCircleIcon />} onClick={onCheckIn}>
            Check in
          </Button>
        )}
      </GlowCard>
    </Box>
  )
}