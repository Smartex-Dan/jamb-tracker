import type { Attempt } from './types'
import { SUBJECT_COLORS } from './theme'

export const SUBJECT_OPTIONS = [
  'English',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'Government',
  'Literature in English',
  'Commerce',
  'Accounting',
  'Geography',
  'CRS',
  'IRS',
  'Agricultural Science',
  'History',
  'Civic Education',
  'Further Mathematics',
  'Yoruba',
  'Igbo',
  'Hausa',
]

// ---------- dates ----------
export const fmtDate = (d: Date) => d.toLocaleDateString('en-CA') // YYYY-MM-DD

export const todayStr = () => fmtDate(new Date())

export const todayLong = () =>
  new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

export const prettyDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

export function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / 86_400_000)
}

// ---------- streak ----------
export function currentStreak(days: string[]): number {
  const set = new Set(days)
  const d = new Date()
  if (!set.has(fmtDate(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (set.has(fmtDate(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function lastNDays(n: number): string[] {
  const out: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    out.push(fmtDate(d))
  }
  return out
}

// ---------- maths ----------
export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

export const subjectColor = (subjects: string[], subject: string) =>
  SUBJECT_COLORS[Math.max(0, subjects.indexOf(subject)) % SUBJECT_COLORS.length]

export function averageInfo(attempts: Attempt[]) {
  const last = attempts.slice(-5)
  if (!last.length) return { avg: null as number | null, delta: null as number | null, label: '' }
  const avg = Math.round(mean(last.map((a) => a.total)))
  const prev = attempts.slice(-10, -5)
  if (prev.length) {
    return { avg, delta: avg - Math.round(mean(prev.map((a) => a.total))), label: 'vs previous 5' }
  }
  if (attempts.length >= 2) {
    const d = attempts[attempts.length - 1].total - attempts[attempts.length - 2].total
    return { avg, delta: d, label: 'vs last CBT' }
  }
  return { avg, delta: null as number | null, label: '' }
}

export interface SubjectStat {
  subject: string
  latest: number
  average: number
  best: number
  change: number | null
  count: number
  color: string
  series: { n: number; score: number }[]
}

export function subjectStats(attempts: Attempt[], subjects: string[]): SubjectStat[] {
  const out: SubjectStat[] = []
  for (const subject of subjects) {
    const series: { n: number; score: number }[] = []
    attempts.forEach((a, i) => {
      const v = a.scores[subject]
      if (v !== undefined) series.push({ n: i + 1, score: v })
    })
    if (!series.length) continue
    const scores = series.map((p) => p.score)
    out.push({
      subject,
      latest: scores[scores.length - 1],
      average: Math.round(mean(scores) * 10) / 10,
      best: Math.max(...scores),
      change: scores.length > 1 ? scores[scores.length - 1] - scores[scores.length - 2] : null,
      count: scores.length,
      color: subjectColor(subjects, subject),
      series,
    })
  }
  return out
}

export interface Projection {
  avg: number | null
  gap: number | null
  slope: number | null
  cbtsToTarget: number | null
  sample: number
}

export function projection(attempts: Attempt[], target: number): Projection {
  const recent = attempts.slice(-5)
  if (!recent.length) return { avg: null, gap: null, slope: null, cbtsToTarget: null, sample: 0 }
  const ys = recent.map((a) => a.total)
  const avg = Math.round(mean(ys))
  const gap = target - avg
  if (recent.length < 3) return { avg, gap, slope: null, cbtsToTarget: null, sample: recent.length }

  const xs = ys.map((_, i) => i)
  const mx = mean(xs)
  const my = mean(ys)
  const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0)
  const den = xs.reduce((s, x) => s + (x - mx) ** 2, 0)
  const slope = den ? Math.round((num / den) * 10) / 10 : 0
  const cbtsToTarget = gap <= 0 ? 0 : slope > 0 ? Math.ceil(gap / slope) : null
  return { avg, gap, slope, cbtsToTarget, sample: ys.length }
}

// ---------- export ----------
export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function attemptsToCsv(attempts: Attempt[]): string {
  const subjects = Array.from(new Set(attempts.flatMap((a) => Object.keys(a.scores))))
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
  const header = ['date', 'label', ...subjects, 'total', 'notes'].map(esc).join(',')
  const rows = attempts.map((a) =>
    [a.taken_on, a.label, ...subjects.map((s) => a.scores[s] ?? ''), a.total, a.notes].map(esc).join(','),
  )
  return [header, ...rows].join('\n')
}