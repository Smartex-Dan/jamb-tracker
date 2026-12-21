import { Box, LinearProgress, Stack, Typography } from '@mui/material'
import EventIcon from '@mui/icons-material/Event'
import TrackChangesIcon from '@mui/icons-material/TrackChanges'
import type { Attempt, Settings } from '../types'
import { C, HERO_GRAD } from '../theme'
import { averageInfo, daysUntil, greeting, todayLong } from '../utils'

interface Props {
  attempts: Attempt[]
  settings: Settings
}

export default function Hero({ attempts, settings }: Props) {
  const left = daysUntil(settings.exam_date)
  const info = averageInfo(attempts)
  const pct =
    info.avg !== null && settings.target > 0 ? Math.min(100, Math.round((info.avg / settings.target) * 100)) : 0

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 2 }}>
        <Box>
          <Typography sx={{ fontSize: { xs: 24, sm: 30 }, fontWeight: 800, lineHeight: 1.15 }}>
            {greeting()}
            {settings.name ? `, ${settings.name}` : ''}
          </Typography>
          <Typography sx={{ color: C.muted }}>Your JAMB journey continues.</Typography>
        </Box>
        <Stack
          direction="row"
          spacing={0.75}
          sx={{
            alignItems: 'center',
            px: 1.5,
            py: 0.75,
            borderRadius: '14px',
            border: `1px solid ${C.border}`,
            bgcolor: 'rgba(255,255,255,0.04)',
            whiteSpace: 'nowrap',
          }}
        >
          <EventIcon fontSize="small" />
          <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{todayLong()}</Typography>
        </Stack>
      </Stack>

      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '28px',
          p: { xs: 2.5, sm: 3.5 },
          background: HERO_GRAD,
          border: `1px solid ${C.border}`,
          boxShadow: '0 20px 50px rgba(20,184,166,0.25)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: -70,
            right: -50,
            width: 240,
            height: 240,
            borderRadius: '50%',
            bgcolor: 'rgba(34,211,238,0.18)',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -100,
            left: '30%',
            width: 220,
            height: 220,
            borderRadius: '50%',
            bgcolor: 'rgba(163,230,53,0.08)',
          }}
        />

        <Stack direction="row" sx={{ position: 'relative', alignItems: 'center', flexWrap: 'wrap', gap: 2.5 }}>
          <Box
            sx={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'rgba(255,255,255,0.12)',
              border: '2px solid rgba(255,255,255,0.35)',
              boxShadow: '0 0 28px rgba(34,211,238,0.5)',
              color: '#fff',
            }}
          >
            <TrackChangesIcon sx={{ fontSize: 38 }} />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 13, fontWeight: 700, opacity: 0.85 }}>JAMB 2027</Typography>
            {left === null ? (
              <Typography sx={{ fontSize: 20, fontWeight: 800 }}>Set your exam date</Typography>
            ) : (
              <Typography sx={{ fontSize: { xs: 28, sm: 36 }, fontWeight: 800, lineHeight: 1.05 }}>
                {left < 0 ? 'Exam done' : left}
                {left >= 0 && (
                  <Box component="span" sx={{ fontSize: { xs: 16, sm: 20 }, ml: 1, fontWeight: 800 }}>
                    {left === 1 ? 'DAY LEFT' : 'DAYS LEFT'}
                  </Box>
                )}
              </Typography>
            )}
          </Box>

          <Box
            sx={{
              width: '1px',
              alignSelf: 'stretch',
              bgcolor: 'rgba(255,255,255,0.25)',
              display: { xs: 'none', sm: 'block' },
            }}
          />

          <Box>
            <Typography sx={{ fontSize: 13, fontWeight: 700, opacity: 0.85 }}>TARGET</Typography>
            <Typography sx={{ fontSize: { xs: 28, sm: 36 }, fontWeight: 800, lineHeight: 1.05 }}>
              {settings.target}+
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ position: 'relative', mt: 2.5 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
            <Typography sx={{ fontSize: 13, fontStyle: 'italic', opacity: 0.9 }}>
              Every practice brings you closer.
            </Typography>
            <Typography sx={{ fontSize: 13, fontWeight: 800 }}>{pct}% of target</Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={pct}
            sx={{
              height: 10,
              borderRadius: 5,
              bgcolor: 'rgba(255,255,255,0.2)',
              '& .MuiLinearProgress-bar': { borderRadius: 5, background: 'linear-gradient(90deg,#A3E635,#22D3EE)' },
            }}
          />
        </Box>
      </Box>
    </Box>
  )
}