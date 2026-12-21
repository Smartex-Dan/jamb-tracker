import { Box, Chip, Dialog, DialogContent, IconButton, LinearProgress, Stack, Tooltip, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import LockIcon from '@mui/icons-material/Lock'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch'
import BoltIcon from '@mui/icons-material/Bolt'
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium'
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment'
import WhatshotIcon from '@mui/icons-material/Whatshot'
import StarIcon from '@mui/icons-material/Star'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh'
import ShieldIcon from '@mui/icons-material/Shield'
import type { SvgIconComponent } from '@mui/icons-material'
import type { Badge, BadgeIconKey } from '../badges'
import { C } from '../theme'
import { GlowCard, SectionTitle } from './ui'

const ICONS: Record<BadgeIconKey, SvgIconComponent> = {
  rocket: RocketLaunchIcon,
  bolt: BoltIcon,
  premium: WorkspacePremiumIcon,
  fire: LocalFireDepartmentIcon,
  whatshot: WhatshotIcon,
  star: StarIcon,
  trophy: EmojiEventsIcon,
  rising: TrendingUpIcon,
  fixer: AutoFixHighIcon,
  shield: ShieldIcon,
}

function BadgeCircle({ badge, size = 44 }: { badge: Badge; size?: number }) {
  const Icon = ICONS[badge.icon]
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        bgcolor: badge.unlocked ? `${badge.color}26` : 'rgba(255,255,255,0.05)',
        border: badge.unlocked ? `2px solid ${badge.color}` : '2px dashed rgba(255,255,255,0.18)',
        boxShadow: badge.unlocked ? `0 0 18px ${badge.color}55` : 'none',
        color: badge.unlocked ? badge.color : 'rgba(255,255,255,0.3)',
      }}
    >
      {badge.unlocked ? <Icon /> : <LockIcon fontSize="small" />}
    </Box>
  )
}

export function AchievementsSummary({ badges, onViewAll }: { badges: Badge[]; onViewAll: () => void }) {
  const done = badges.filter((b) => b.unlocked).length
  const next = badges
    .filter((b) => !b.unlocked)
    .sort((a, b) => b.current / b.goal - a.current / a.goal)[0]

  return (
    <GlowCard glow={C.lime}>
      <SectionTitle
        icon={<EmojiEventsIcon />}
        title={`Achievements ${done}/${badges.length}`}
        action={{ label: 'View all', onClick: onViewAll }}
      />
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.25, mb: 2 }}>
        {badges.map((b) => (
          <Tooltip key={b.id} title={b.unlocked ? b.title : `${b.title}: ${b.description}`}>
            <span>
              <BadgeCircle badge={b} />
            </span>
          </Tooltip>
        ))}
      </Stack>

      {next ? (
        <Box>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Next up: {next.title}</Typography>
            <Typography sx={{ fontSize: 13, color: C.muted }}>
              {next.current} / {next.goal}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={(next.current / next.goal) * 100}
            sx={{
              height: 8,
              borderRadius: 4,
              bgcolor: 'rgba(255,255,255,0.08)',
              '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: next.color },
            }}
          />
          <Typography sx={{ fontSize: 12, color: C.muted, mt: 0.75 }}>{next.description}</Typography>
        </Box>
      ) : (
        <Typography sx={{ fontWeight: 700, color: C.lime }}>Every achievement unlocked. Well done.</Typography>
      )}
    </GlowCard>
  )
}

export function AchievementsDialog({
  open,
  badges,
  onClose,
}: {
  open: boolean
  badges: Badge[]
  onClose: () => void
}) {
  const done = badges.filter((b) => b.unlocked).length

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" scroll="paper">
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', px: 3, pt: 2.5, pb: 1.5 }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <EmojiEventsIcon sx={{ color: C.lime }} />
          <Typography variant="h6">Achievements</Typography>
          <Chip
            size="small"
            label={`${done} / ${badges.length}`}
            sx={{ fontWeight: 800, color: C.lime, bgcolor: 'rgba(163,230,53,0.12)' }}
          />
        </Stack>
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </Stack>

      <DialogContent sx={{ pt: 0.5 }}>
        <Stack spacing={1.5}>
          {badges.map((b) => (
            <Stack
              key={b.id}
              direction="row"
              spacing={1.75}
              sx={{
                alignItems: 'center',
                p: 1.5,
                borderRadius: '18px',
                bgcolor: 'rgba(255,255,255,0.03)',
                border: `1px solid ${b.unlocked ? `${b.color}55` : C.border}`,
              }}
            >
              <BadgeCircle badge={b} size={52} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Typography sx={{ fontWeight: 800 }}>{b.title}</Typography>
                  {b.unlocked && (
                    <Chip
                      size="small"
                      icon={<CheckCircleIcon />}
                      label="Unlocked"
                      sx={{
                        fontWeight: 700,
                        color: C.lime,
                        bgcolor: 'rgba(163,230,53,0.12)',
                        '& .MuiChip-icon': { color: C.lime },
                      }}
                    />
                  )}
                </Stack>
                <Typography sx={{ fontSize: 13, color: C.muted }}>{b.description}</Typography>
                {!b.unlocked && (
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 0.75 }}>
                    <LinearProgress
                      variant="determinate"
                      value={(b.current / b.goal) * 100}
                      sx={{
                        flex: 1,
                        height: 6,
                        borderRadius: 3,
                        bgcolor: 'rgba(255,255,255,0.08)',
                        '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: b.color },
                      }}
                    />
                    <Typography sx={{ fontSize: 12, color: C.muted, fontWeight: 700 }}>
                      {b.current} / {b.goal}
                    </Typography>
                  </Stack>
                )}
              </Box>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
    </Dialog>
  )
}