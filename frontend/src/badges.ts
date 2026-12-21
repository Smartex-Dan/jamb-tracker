import type { Attempt, JournalEntry, Settings } from './types'
import { C } from './theme'

export type BadgeIconKey =
  | 'rocket'
  | 'bolt'
  | 'premium'
  | 'fire'
  | 'whatshot'
  | 'star'
  | 'trophy'
  | 'rising'
  | 'fixer'
  | 'shield'

export interface Badge {
  id: string
  title: string
  description: string
  color: string
  icon: BadgeIconKey
  current: number
  goal: number
  unlocked: boolean
}

function longestStreak(days: string[]): number {
  const sorted = Array.from(new Set(days)).sort()
  let best = 0
  let run = 0
  let prev: number | null = null
  for (const d of sorted) {
    const t = new Date(`${d}T00:00:00`).getTime()
    run = prev !== null && Math.round((t - prev) / 86_400_000) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = t
  }
  return best
}

function longestRise(totals: number[]): number {
  let best = 0
  let run = 0
  for (let i = 1; i < totals.length; i++) {
    run = totals[i] > totals[i - 1] ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

export function computeBadges(
  attempts: Attempt[],
  checkins: string[],
  journal: JournalEntry[],
  settings: Settings,
): Badge[] {
  const totals = attempts.map((a) => a.total)
  const best = totals.length ? Math.max(...totals) : 0
  const streak = longestStreak([...checkins, ...attempts.map((a) => a.taken_on)])
  const rise = longestRise(totals)
  const revised = journal.filter((j) => j.status === 'revised').length

  const latest: Record<string, number> = {}
  attempts.forEach((a) =>
    Object.entries(a.scores).forEach(([s, v]) => {
      latest[s] = v
    }),
  )
  const strong = settings.subjects.filter((s) => (latest[s] ?? 0) >= 70).length
  const target = Math.max(1, settings.target)

  const make = (
    id: string,
    title: string,
    description: string,
    color: string,
    icon: BadgeIconKey,
    current: number,
    goal: number,
  ): Badge => ({
    id,
    title,
    description,
    color,
    icon,
    current: Math.min(current, goal),
    goal,
    unlocked: current >= goal,
  })

  return [
    make('first-cbt', 'First step', 'Complete your first CBT', C.cyan, 'rocket', attempts.length, 1),
    make('cbt-5', 'Getting serious', 'Complete 5 CBTs', C.teal, 'bolt', attempts.length, 5),
    make('cbt-10', 'Double digits', 'Complete 10 CBTs', C.amber, 'premium', attempts.length, 10),
    make('streak-7', 'One-week streak', 'Stay active 7 days in a row (check-in or CBT)', C.amber, 'fire', streak, 7),
    make('streak-10', 'Ten-day streak', 'Stay active 10 days in a row (check-in or CBT)', C.pink, 'whatshot', streak, 10),
    make('score-250', 'Quarter-mark', 'Score 250 or more in a CBT', C.lime, 'star', best, 250),
    make('target', 'Target reached', `Reach your target of ${settings.target}`, C.lime, 'trophy', best, target),
    make('rising', 'On the rise', 'Beat your previous aggregate twice in a row', C.cyan, 'rising', rise, 2),
    make('fixer', 'Fix it', 'Mark a journal entry as revised', C.pink, 'fixer', revised, 1),
    make(
      'balanced',
      'No weak spots',
      'Get 70+ in every subject in your latest scores',
      C.teal,
      'shield',
      strong,
      settings.subjects.length,
    ),
  ]
}