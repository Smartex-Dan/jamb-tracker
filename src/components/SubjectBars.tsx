import { Box, Chip, LinearProgress, Stack, Typography } from '@mui/material'
import DonutLargeIcon from '@mui/icons-material/DonutLarge'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined'
import type { SubjectStat } from '../utils'
import { C } from '../theme'
import { GlowCard, SectionTitle, SubjectIcon } from './ui'

interface Props {
  stats: SubjectStat[]
  onView: () => void
}

export default function SubjectBars({ stats, onView }: Props) {
  const weakest = stats.length ? stats.reduce((a, b) => (a.latest <= b.latest ? a : b)) : null

  return (
    <GlowCard glow={C.cyan}>
      <SectionTitle
        icon={<DonutLargeIcon />}
        title="Subject performance"
        action={{ label: 'View', onClick: onView }}
      />
      {stats.length === 0 ? (
        <Typography sx={{ color: C.muted, py: 3, textAlign: 'center' }}>No subject scores yet.</Typography>
      ) : (
        <Stack spacing={1.75}>
          {stats.map((s) => (
            <Stack key={s.subject} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
              <SubjectIcon subject={s.subject} color={s.color} />
              <Typography sx={{ width: 96, fontSize: 14, fontWeight: 600 }} noWrap>
                {s.subject}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={s.latest}
                sx={{
                  flex: 1,
                  height: 8,
                  borderRadius: 4,
                  bgcolor: 'rgba(255,255,255,0.08)',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    background: `linear-gradient(90deg, ${s.color}88, ${s.color})`,
                  },
                }}
              />
              <Typography sx={{ width: 28, textAlign: 'right', fontWeight: 800 }}>{s.latest}</Typography>
            </Stack>
          ))}
          {weakest && (
            <Box sx={{ pt: 0.5 }}>
              {weakest.latest < 70 ? (
                <Chip
                  icon={<ErrorOutlineIcon />}
                  label={`${weakest.subject} needs attention`}
                  sx={{
                    fontWeight: 700,
                    color: C.amber,
                    bgcolor: 'rgba(251,191,36,0.12)',
                    border: '1px solid rgba(251,191,36,0.35)',
                    '& .MuiChip-icon': { color: C.amber },
                  }}
                />
              ) : (
                <Chip
                  icon={<CheckCircleOutlineIcon />}
                  label="All subjects above 70"
                  sx={{
                    fontWeight: 700,
                    color: C.lime,
                    bgcolor: 'rgba(163,230,53,0.12)',
                    border: '1px solid rgba(163,230,53,0.35)',
                    '& .MuiChip-icon': { color: C.lime },
                  }}
                />
              )}
            </Box>
          )}
        </Stack>
      )}
    </GlowCard>
  )
}