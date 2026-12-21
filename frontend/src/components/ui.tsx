import type { ReactNode } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import RemoveIcon from '@mui/icons-material/Remove'
import CalculateIcon from '@mui/icons-material/Calculate'
import BoltIcon from '@mui/icons-material/Bolt'
import ScienceIcon from '@mui/icons-material/Science'
import BiotechIcon from '@mui/icons-material/Biotech'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import PublicIcon from '@mui/icons-material/Public'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import type { SvgIconComponent } from '@mui/icons-material'
import { C } from '../theme'

export function GlowCard({ children, glow = C.cyan }: { children: ReactNode; glow?: string }) {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '24px',
        p: 2.5,
        border: `1px solid ${C.border}`,
        background: `radial-gradient(circle at 100% 100%, ${glow}33, transparent 55%), ${C.card}`,
        boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
      }}
    >
      {children}
    </Box>
  )
}

export function SectionTitle({
  icon,
  title,
  action,
}: {
  icon: ReactNode
  title: string
  action?: { label: string; onClick: () => void }
}) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Box sx={{ color: C.cyan, display: 'flex' }}>{icon}</Box>
        <Typography sx={{ fontWeight: 800, letterSpacing: 0.8, textTransform: 'uppercase', fontSize: 14 }}>
          {title}
        </Typography>
      </Stack>
      {action && (
        <Button
          size="small"
          onClick={action.onClick}
          endIcon={<ArrowForwardIcon fontSize="small" />}
          sx={{ color: C.cyan, fontWeight: 700, minWidth: 0 }}
        >
          {action.label}
        </Button>
      )}
    </Stack>
  )
}

export function ChangeBadge({ value }: { value: number | null }) {
  if (value === null) {
    return (
      <Box component="span" sx={{ color: C.muted, fontSize: 13 }}>
        —
      </Box>
    )
  }
  const up = value > 0
  const down = value < 0
  const color = up ? C.lime : down ? C.danger : C.muted
  return (
    <Box
      component="span"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.25, color, fontWeight: 800, fontSize: 13 }}
    >
      {up ? (
        <ArrowUpwardIcon sx={{ fontSize: 16 }} />
      ) : down ? (
        <ArrowDownwardIcon sx={{ fontSize: 16 }} />
      ) : (
        <RemoveIcon sx={{ fontSize: 16 }} />
      )}
      {Math.abs(value)}
    </Box>
  )
}

export function SubjectIcon({ subject, color }: { subject: string; color: string }) {
  const s = subject.toLowerCase()
  const Icon: SvgIconComponent = s.includes('math')
    ? CalculateIcon
    : s.includes('phys')
      ? BoltIcon
      : s.includes('chem')
        ? ScienceIcon
        : s.includes('bio')
          ? BiotechIcon
          : s.includes('english') || s.includes('literature')
            ? MenuBookIcon
            : s.includes('econ')
              ? TrendingUpIcon
              : s.includes('gov')
                ? AccountBalanceIcon
                : s.includes('geo')
                  ? PublicIcon
                  : AutoStoriesIcon
  return <Icon fontSize="small" sx={{ color }} />
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <GlowCard>
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <Box sx={{ color: C.cyan, mb: 1, '& svg': { fontSize: 48 } }}>{icon}</Box>
        <Typography variant="h6">{title}</Typography>
        <Typography sx={{ color: C.muted }}>{text}</Typography>
      </Box>
    </GlowCard>
  )
}