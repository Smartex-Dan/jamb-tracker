import type { ReactNode } from 'react'
import { Box, ButtonBase, Typography } from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import BarChartIcon from '@mui/icons-material/BarChart'
import HistoryIcon from '@mui/icons-material/History'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import AddIcon from '@mui/icons-material/Add'
import { C, GRAD } from '../theme'

export type Tab = 'home' | 'performance' | 'history' | 'journal' | 'settings'

interface Props {
  tab: Tab
  onTab: (t: Tab) => void
  onLog: () => void
}

function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: ReactNode
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        flexDirection: 'column',
        gap: 0.25,
        py: 1.5,
        position: 'relative',
        color: active ? C.cyan : C.muted,
        fontFamily: 'inherit',
      }}
    >
      {active && (
        <Box sx={{ position: 'absolute', top: 0, width: 36, height: 3, borderRadius: 2, bgcolor: C.cyan }} />
      )}
      {icon}
      <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{label}</Typography>
    </ButtonBase>
  )
}

export default function BottomNav({ tab, onTab, onLog }: Props) {
  return (
    <Box sx={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 20 }}>
      <Box sx={{ position: 'relative', maxWidth: 760, mx: 'auto' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 88px 1fr 1fr',
            alignItems: 'end',
            px: 1,
            bgcolor: 'rgba(6,28,38,0.9)',
            backdropFilter: 'blur(16px)',
            borderTop: `1px solid ${C.border}`,
            borderRadius: '28px 28px 0 0',
            pb: 'env(safe-area-inset-bottom)',
          }}
        >
          <NavItem icon={<HomeIcon />} label="Home" active={tab === 'home'} onClick={() => onTab('home')} />
          <NavItem
            icon={<BarChartIcon />}
            label="Performance"
            active={tab === 'performance'}
            onClick={() => onTab('performance')}
          />
          <Box />
          <NavItem
            icon={<HistoryIcon />}
            label="History"
            active={tab === 'history'}
            onClick={() => onTab('history')}
          />
          <NavItem
            icon={<AutoStoriesIcon />}
            label="Journal"
            active={tab === 'journal'}
            onClick={() => onTab('journal')}
          />
        </Box>
        <ButtonBase
          onClick={onLog}
          aria-label="Log new CBT"
          sx={{
            position: 'absolute',
            left: '50%',
            top: -28,
            transform: 'translateX(-50%)',
            width: 68,
            height: 68,
            borderRadius: '50%',
            background: GRAD,
            color: '#03181F',
            border: `4px solid ${C.bg}`,
            boxShadow: '0 10px 30px rgba(34,211,238,0.5)',
          }}
        >
          <AddIcon sx={{ fontSize: 34 }} />
        </ButtonBase>
      </Box>
    </Box>
  )
}