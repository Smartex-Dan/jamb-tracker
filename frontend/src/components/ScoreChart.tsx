import { Box, Stack, Typography } from '@mui/material'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Attempt, Settings } from '../types'
import { C } from '../theme'
import { GlowCard, SectionTitle } from './ui'

interface Props {
  attempts: Attempt[]
  settings: Settings
  onViewDetails: () => void
}

export default function ScoreChart({ attempts, settings, onViewDetails }: Props) {
  const data = attempts.map((a, i) => ({ n: i + 1, total: a.total }))

  return (
    <GlowCard glow={C.teal}>
      <SectionTitle
        icon={<TrendingUpIcon />}
        title="Score progression"
        action={{ label: 'View details', onClick: onViewDetails }}
      />

      <Stack direction="row" spacing={2.5} sx={{ justifyContent: 'center', mb: 1, color: C.muted }}>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: C.cyan }} />
          <Typography sx={{ fontSize: 13 }}>Aggregate</Typography>
        </Stack>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <Box sx={{ width: 22, borderTop: `2px dashed ${C.amber}` }} />
          <Typography sx={{ fontSize: 13 }}>Target ({settings.target})</Typography>
        </Stack>
      </Stack>

      {data.length === 0 ? (
        <Box sx={{ py: 6, textAlign: 'center', color: C.muted }}>
          Log your first CBT to see your progression.
        </Box>
      ) : (
        <Box sx={{ height: 260 }}>
          <ResponsiveContainer>
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.cyan} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={C.cyan} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="n" tickLine={false} axisLine={false} tick={{ fill: C.muted, fontSize: 12 }} />
              <YAxis
                domain={[0, 400]}
                ticks={[0, 100, 200, 300, 400]}
                tickLine={false}
                axisLine={false}
                tick={{ fill: C.muted, fontSize: 12 }}
              />
              <Tooltip
                cursor={{ stroke: C.cyan, strokeOpacity: 0.3 }}
                contentStyle={{
                  background: C.cardHi,
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                  color: C.text,
                }}
                labelFormatter={(n) => `CBT #${n}`}
                formatter={(value) => [`${value} / 400`, 'Aggregate']}
              />
              <ReferenceLine y={settings.target} stroke={C.amber} strokeDasharray="6 5" />
              <Area
                type="monotone"
                dataKey="total"
                stroke={C.cyan}
                strokeWidth={3}
                fill="url(#areaFill)"
                dot={{ r: 4, fill: C.bg, stroke: C.cyan, strokeWidth: 2 }}
                activeDot={{ r: 6, fill: C.cyan }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      )}
    </GlowCard>
  )
}