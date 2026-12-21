import { useState } from 'react'
import { Box, Stack, Typography } from '@mui/material'
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch'
import type { Attempt, Plan, Settings } from '../types'
import type { Badge } from '../badges'
import type { Tab } from '../components/BottomNav'
import { C } from '../theme'
import Hero from '../components/Hero'
import StatCards from '../components/StatCards'
import RevisionCard from '../components/RevisionCard'
import ScoreChart from '../components/ScoreChart'
import Projection from '../components/Projection'
import SubjectBars from '../components/SubjectBars'
import RecentList from '../components/RecentList'
import { AchievementsDialog, AchievementsSummary } from '../components/Achievements'
import { GlowCard, SectionTitle } from '../components/ui'
import { subjectStats } from '../utils'

interface Props {
  attempts: Attempt[]
  settings: Settings
  checkins: string[]
  plans: Plan[]
  badges: Badge[]
  onCheckIn: () => void
  onLog: () => void
  onPlan: () => void
  onTogglePlan: (id: number, status: 'planned' | 'done') => void
  onOpenPlanner: () => void
  goTo: (t: Tab) => void
}

export default function Home({
  attempts,
  settings,
  checkins,
  plans,
  badges,
  onCheckIn,
  onLog,
  onPlan,
  onTogglePlan,
  onOpenPlanner,
  goTo,
}: Props) {
  const stats = subjectStats(attempts, settings.subjects)
  const [badgesOpen, setBadgesOpen] = useState(false)

  return (
    <>
      <Stack spacing={2.5}>
        <Hero attempts={attempts} settings={settings} />

        {attempts.length === 0 && (
          <GlowCard glow={C.cyan}>
            <SectionTitle icon={<RocketLaunchIcon />} title="Welcome" />
            <Stack spacing={0.75}>
              <Typography>1. Open Settings (gear icon, top right) and pick your 4 subjects, target score and exam date.</Typography>
              <Typography>2. Tap the + button after each CBT to log your scores.</Typography>
              <Typography>3. Check in daily to build your streak.</Typography>
              <Typography sx={{ color: C.muted, fontSize: 13, pt: 0.5 }}>
                Your data stays in this browser only. Back it up from Settings now and then.
              </Typography>
            </Stack>
          </GlowCard>
        )}

        <StatCards attempts={attempts} settings={settings} checkins={checkins} onCheckIn={onCheckIn} />
        <RevisionCard
          plans={plans}
          settings={settings}
          onToggle={onTogglePlan}
          onPlan={onPlan}
          onOpenPlanner={onOpenPlanner}
        />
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