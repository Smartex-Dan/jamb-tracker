import type { Plan } from './types'
import { fmtDate, todayStr } from './utils'

export function tomorrowStr(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return fmtDate(d)
}

export function relativeDay(iso: string): string {
  if (iso === todayStr()) return 'Today'
  if (iso === tomorrowStr()) return 'Tomorrow'
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function dueBuckets(plans: Plan[]) {
  const t = todayStr()
  const open = plans.filter((p) => p.status === 'planned')
  return {
    overdue: open.filter((p) => p.planned_on < t),
    today: open.filter((p) => p.planned_on === t),
    later: open.filter((p) => p.planned_on > t),
  }
}