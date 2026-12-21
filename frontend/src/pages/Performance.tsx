import {
  Box,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import BarChartIcon from '@mui/icons-material/BarChart'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined'
import ShowChartIcon from '@mui/icons-material/ShowChart'
import TableChartIcon from '@mui/icons-material/TableChart'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Attempt, Settings } from '../types'
import { C } from '../theme'
import { subjectStats } from '../utils'
import { ChangeBadge, EmptyState, GlowCard, SectionTitle, SubjectIcon } from '../components/ui'

interface Props {
  attempts: Attempt[]
  settings: Settings
}

const cell = { borderBottom: '1px solid rgba(255,255,255,0.06)', color: C.text }
const head = { borderBottom: `1px solid ${C.border}`, color: C.muted, fontWeight: 800 }

export default function Performance({ attempts, settings }: Props) {
  const stats = subjectStats(attempts, settings.subjects)

  if (!stats.length) {
    return (
      <EmptyState
        icon={<BarChartIcon />}
        title="No subject data yet"
        text="Log a CBT and your subject breakdown will appear here."
      />
    )
  }

  const strongest = stats.reduce((a, b) => (a.average >= b.average ? a : b))
  const weakest = stats.reduce((a, b) => (a.average <= b.average ? a : b))

  return (
    <Stack spacing={2.5}>
      <Typography variant="h5">Performance</Typography>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <GlowCard glow={C.lime}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: C.lime, mb: 0.5 }}>
            <EmojiEventsIcon fontSize="small" />
            <Typography sx={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Strongest subject
            </Typography>
          </Stack>
          <Typography variant="h5">{strongest.subject}</Typography>
          <Typography sx={{ color: C.muted }}>Average {strongest.average}/100</Typography>
        </GlowCard>
        <GlowCard glow={C.amber}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: C.amber, mb: 0.5 }}>
            <ErrorOutlineIcon fontSize="small" />
            <Typography sx={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Weakest subject
            </Typography>
          </Stack>
          <Typography variant="h5">{weakest.subject}</Typography>
          <Typography sx={{ color: C.muted }}>Average {weakest.average}/100</Typography>
        </GlowCard>
      </Box>

      <GlowCard glow={C.cyan}>
        <SectionTitle icon={<TableChartIcon />} title="Subject breakdown" />
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={head}>Subject</TableCell>
                <TableCell align="right" sx={head}>
                  Latest
                </TableCell>
                <TableCell align="right" sx={head}>
                  Average
                </TableCell>
                <TableCell align="right" sx={head}>
                  Best
                </TableCell>
                <TableCell align="right" sx={head}>
                  Change
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {stats.map((s) => (
                <TableRow key={s.subject}>
                  <TableCell sx={cell}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <SubjectIcon subject={s.subject} color={s.color} />
                      <span>{s.subject}</span>
                    </Stack>
                  </TableCell>
                  <TableCell align="right" sx={{ ...cell, fontWeight: 800 }}>
                    {s.latest}
                  </TableCell>
                  <TableCell align="right" sx={cell}>
                    {s.average}
                  </TableCell>
                  <TableCell align="right" sx={cell}>
                    {s.best}
                  </TableCell>
                  <TableCell align="right" sx={cell}>
                    <ChangeBadge value={s.change} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </GlowCard>

      <SectionTitle icon={<ShowChartIcon />} title="Subject progress" />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        {stats.map((s, i) => (
          <GlowCard key={s.subject} glow={s.color}>
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <SubjectIcon subject={s.subject} color={s.color} />
                <Typography sx={{ fontWeight: 800 }}>{s.subject}</Typography>
              </Stack>
              <ChangeBadge value={s.change} />
            </Stack>
            <Typography sx={{ fontSize: 30, fontWeight: 800 }}>
              {s.latest}
              <Box component="span" sx={{ fontSize: 14, color: C.muted, fontWeight: 600 }}>
                {' '}
                / 100
              </Box>
            </Typography>
            <Box sx={{ height: 90, mx: -1 }}>
              <ResponsiveContainer>
                <AreaChart data={s.series} margin={{ top: 6, right: 8, left: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`sp-${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={s.color} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="n" hide />
                  <YAxis domain={[0, 100]} hide />
                  <Tooltip
                    contentStyle={{
                      background: C.cardHi,
                      border: `1px solid ${C.border}`,
                      borderRadius: 12,
                      color: C.text,
                    }}
                    labelFormatter={(n) => `CBT #${n}`}
                    formatter={(v) => [`${v} / 100`, s.subject]}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke={s.color}
                    strokeWidth={2.5}
                    fill={`url(#sp-${i})`}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </GlowCard>
        ))}
      </Box>
    </Stack>
  )
}