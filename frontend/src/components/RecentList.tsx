import { Box, Button, ButtonBase, Stack, Typography } from '@mui/material'
import HistoryIcon from '@mui/icons-material/History'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import AddIcon from '@mui/icons-material/Add'
import type { Attempt } from '../types'
import { C } from '../theme'
import { prettyDate } from '../utils'
import { GlowCard, SectionTitle } from './ui'

interface Props {
  attempts: Attempt[]
  onAll: () => void
  onLog: () => void
}

export default function RecentList({ attempts, onAll, onLog }: Props) {
  const recent = attempts.slice(-2).reverse()

  return (
    <GlowCard glow={C.teal}>
      <SectionTitle icon={<HistoryIcon />} title="Recent CBT" action={{ label: 'All', onClick: onAll }} />
      <Stack spacing={1.25} sx={{ mb: 2 }}>
        {recent.length === 0 && (
          <Typography sx={{ color: C.muted, py: 2, textAlign: 'center' }}>No attempts yet.</Typography>
        )}
        {recent.map((a, i) => {
          const n = attempts.length - i
          return (
            <ButtonBase
              key={a.id}
              onClick={onAll}
              sx={{
                display: 'flex',
                justifyContent: 'flex-start',
                textAlign: 'left',
                gap: 1.5,
                p: 1,
                borderRadius: '16px',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' },
              }}
            >
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: 'rgba(34,211,238,0.12)',
                  color: C.cyan,
                  flexShrink: 0,
                }}
              >
                <EmojiEventsIcon />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 800 }}>CBT #{String(n).padStart(2, '0')}</Typography>
                <Typography sx={{ fontSize: 12, color: C.muted }} noWrap>
                  {prettyDate(a.taken_on)}
                  {a.label ? ` • ${a.label}` : ''}
                </Typography>
                <Typography sx={{ fontWeight: 800, color: C.cyan }}>
                  {a.total}
                  <Box component="span" sx={{ color: C.muted, fontWeight: 600 }}>
                    {' '}
                    / 400
                  </Box>
                </Typography>
              </Box>
              <ChevronRightIcon sx={{ color: C.muted }} />
            </ButtonBase>
          )
        })}
      </Stack>
      <Button variant="contained" fullWidth size="large" startIcon={<AddIcon />} onClick={onLog}>
        Log new CBT
      </Button>
    </GlowCard>
  )
}