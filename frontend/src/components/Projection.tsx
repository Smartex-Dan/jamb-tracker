import { Box, Stack, Typography } from '@mui/material'
import InsightsIcon from '@mui/icons-material/Insights'
import type { Attempt, Settings } from '../types'
import { C } from '../theme'
import { projection } from '../utils'
import { GlowCard, SectionTitle } from './ui'

interface Props {
  attempts: Attempt[]
  settings: Settings
}

function Mini({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 12, color: C.muted, fontWeight: 700, textTransform: 'uppercase' }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 24, fontWeight: 800, color: color ?? C.text }}>{value}</Typography>
    </Box>
  )
}

export default function Projection({ attempts, settings }: Props) {
  const p = projection(attempts, settings.target)

  let message = 'Log at least 3 CBTs to unlock a projection.'
  if (p.avg !== null && p.gap !== null && p.sample >= 3) {
    if (p.gap <= 0) message = 'Your recent average is already at or above your target. Keep it steady.'
    else if (p.cbtsToTarget !== null)
      message = `At your recent pace, you could reach ${settings.target} in about ${p.cbtsToTarget} more CBT${p.cbtsToTarget === 1 ? '' : 's'}.`
    else message = 'Your recent trend is flat or falling. Focus on your weakest subject.'
  }

  return (
    <GlowCard glow={C.lime}>
      <SectionTitle icon={<InsightsIcon />} title="Target projection" />
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 1.5 }}>
        <Mini label="Recent avg" value={p.avg === null ? '—' : String(p.avg)} />
        <Mini
          label="Gap to target"
          value={p.gap === null ? '—' : p.gap <= 0 ? 'None' : `${p.gap} pts`}
          color={p.gap !== null && p.gap > 0 ? C.amber : C.lime}
        />
        <Mini
          label="Trend per CBT"
          value={p.slope === null ? '—' : `${p.slope > 0 ? '+' : ''}${p.slope}`}
          color={p.slope === null ? C.text : p.slope > 0 ? C.lime : p.slope < 0 ? C.danger : C.muted}
        />
      </Stack>
      <Typography sx={{ fontWeight: 600 }}>{message}</Typography>
      <Typography sx={{ fontSize: 12, color: C.muted, mt: 0.75 }}>
        Estimate from your last 5 CBTs. It is not a prediction of your actual JAMB result.
      </Typography>
    </GlowCard>
  )
}