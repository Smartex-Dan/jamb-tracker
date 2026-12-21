import { useState } from 'react'
import { Box, Stack } from '@mui/material'
import type { Attempt, Settings } from '../types'
import type { Badge } from '../badges'
import type { Tab } from '../components/BottomNav'
import Hero from '../components/Hero'
import StatCards from '../components/StatCards'
import ScoreChart from '../components/ScoreChart'
import Projection from '../components/Projection'
import SubjectBars from '../components/SubjectBars'
import RecentList from '../components/RecentList'
import { AchievementsDialog, AchievementsSummary } from '../components/Achievements'
import { subjectStats } from '../utils'

interface Props {
  attempts: Attempt[]
  settings: Settings
  checkins: string[]
  badges: Badge[]
  onCheckIn: () => void
  onLog: () => void
  goTo: (t: Tab) => void
}

export default function Home({ attempts, settings, checkins, badges, onCheckIn, onLog, goTo }: Props) {
  const stats = subjectStats(attempts, settings.subjects)
  const [badgesOpen, setBadgesOpen] = useState(false)

  return (
    <>
      <Stack spacing={2.5}>
        <Hero attempts={attempts} settings={settings} />
        <StatCards attempts={attempts} settings={settings} checkins={checkins} onCheckIn={onCheckIn} />
        <ScoreChart attempts={attempts} settings={settings} onViewDetails={() => goTo('performance')} />
        <Projection attempts={attempts} settings={settings} />
        <AchievementsSummary badges={badges} onViewAll={() => setBadgesOpen(true)} />
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <SubjectBars stats={stats} onView={() => goTo('performance')} />
          <RecentList attempts={attempts} onAll={() => goTo('history')} onLog={onLog} />
        </Box>
      </Stack>
      <AchievementsDialog open={badgesOpen} badges={badges} onClose={() => setBadgesOpen(false)} />
    </>
  )
}