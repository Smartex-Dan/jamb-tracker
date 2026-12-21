import type {
  Attempt,
  JournalEntry,
  NewAttempt,
  NewJournalEntry,
  NewPlan,
  Plan,
  Settings,
} from './types'
import { todayStr } from './utils'

const KEY = 'jamb-tracker-data-v1'
const BACKUP_KEY = 'jamb-tracker-last-backup'
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

interface DB {
  settings: Settings
  attempts: Attempt[]
  checkins: string[]
  journal: JournalEntry[]
  plans: Plan[]
}

export interface ExportFile extends DB {
  app: 'jamb-tracker'
  version: 1
  exported_on: string
}

export interface ImportSummary {
  attempts: number
  checkins: number
  journal: number
  plans: number
}

const DEFAULT_SETTINGS: Settings = {
  name: '',
  subjects: ['English', 'Mathematics', 'Physics', 'Chemistry'],
  target: 300,
  exam_date: '',
}

// ---------- small helpers ----------
const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback)

const trimOr = (v: string | undefined, fallback: string) => (v === undefined ? fallback : v.trim())

const nextId = (xs: { id: number }[]) => xs.reduce((m, x) => Math.max(m, x.id), 0) + 1

const sum = (scores: Record<string, number>) => Object.values(scores).reduce((a, b) => a + b, 0)

function pickId(raw: unknown, used: Set<number>): number {
  const id =
    typeof raw === 'number' && Number.isInteger(raw) && raw > 0 && !used.has(raw)
      ? raw
      : Math.max(0, ...used) + 1
  used.add(id)
  return id
}

function validateScores(raw: unknown): Record<string, number> {
  if (!isObj(raw) || Object.keys(raw).length < 1 || Object.keys(raw).length > 4) {
    throw new Error('Provide scores for up to 4 subjects.')
  }
  const out: Record<string, number> = {}
  for (const [subject, value] of Object.entries(raw)) {
    const n = Number(value)
    if (!Number.isFinite(n)) throw new Error(`Invalid score for ${subject}.`)
    const rounded = Math.round(n)
    if (rounded < 0 || rounded > 100) throw new Error(`${subject} must be between 0 and 100.`)
    out[subject] = rounded
  }
  return out
}

// ---------- normalising (used for loading and importing) ----------
function normalizeSettings(raw: unknown): Settings {
  const s = isObj(raw) ? raw : {}
  const subjects =
    Array.isArray(s.subjects) &&
    s.subjects.length === 4 &&
    s.subjects.every((x) => typeof x === 'string') &&
    new Set(s.subjects).size === 4
      ? (s.subjects as string[])
      : DEFAULT_SETTINGS.subjects
  const t = Number(s.target)
  const target = Number.isFinite(t) && t >= 0 && t <= 400 ? Math.round(t) : DEFAULT_SETTINGS.target
  const exam = str(s.exam_date)
  return {
    name: str(s.name).trim().slice(0, 40),
    subjects,
    target,
    exam_date: DATE_RE.test(exam) ? exam : '',
  }
}

function normalizeAttempts(raw: unknown): Attempt[] {
  if (!Array.isArray(raw)) return []
  const used = new Set<number>()
  const out: Attempt[] = []
  for (const item of raw) {
    if (!isObj(item)) continue
    const takenOn = str(item.taken_on)
    if (!DATE_RE.test(takenOn)) continue
    let scores: Record<string, number>
    try {
      scores = validateScores(item.scores)
    } catch {
      continue
    }
    out.push({
      id: pickId(item.id, used),
      taken_on: takenOn,
      label: str(item.label).trim(),
      scores,
      total: sum(scores),
      notes: str(item.notes).trim(),
    })
  }
  return out.sort((a, b) => a.taken_on.localeCompare(b.taken_on) || a.id - b.id)
}

function normalizeJournal(raw: unknown, attemptIds: Set<number>): JournalEntry[] {
  if (!Array.isArray(raw)) return []
  const used = new Set<number>()
  const out: JournalEntry[] = []
  for (const item of raw) {
    if (!isObj(item)) continue
    const subject = str(item.subject).trim()
    const topic = str(item.topic).trim()
    if (!subject || !topic) continue
    const created = str(item.created_on)
    const link = typeof item.attempt_id === 'number' && attemptIds.has(item.attempt_id) ? item.attempt_id : null
    out.push({
      id: pickId(item.id, used),
      created_on: DATE_RE.test(created) ? created : todayStr(),
      subject,
      topic,
      problem: str(item.problem).trim(),
      action: str(item.action).trim(),
      attempt_id: link,
      status: item.status === 'revised' ? 'revised' : 'open',
    })
  }
  return out
}

function normalizePlans(raw: unknown): Plan[] {
  if (!Array.isArray(raw)) return []
  const used = new Set<number>()
  const out: Plan[] = []
  for (const item of raw) {
    if (!isObj(item)) continue
    const plannedOn = str(item.planned_on)
    const subject = str(item.subject).trim()
    const topic = str(item.topic).trim()
    if (!DATE_RE.test(plannedOn) || !subject || !topic) continue
    out.push({
      id: pickId(item.id, used),
      planned_on: plannedOn,
      subject,
      topic,
      note: str(item.note).trim(),
      status: item.status === 'done' ? 'done' : 'planned',
    })
  }
  return out
}

function normalizeCheckins(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const days = raw.filter((d): d is string => typeof d === 'string' && DATE_RE.test(d))
  return Array.from(new Set(days)).sort()
}

function normalizeDB(raw: unknown): DB {
  const r = isObj(raw) ? raw : {}
  const attempts = normalizeAttempts(r.attempts)
  const ids = new Set(attempts.map((a) => a.id))
  return {
    settings: normalizeSettings(r.settings),
    attempts,
    checkins: normalizeCheckins(r.checkins),
    journal: normalizeJournal(r.journal, ids),
    plans: normalizePlans(r.plans),
  }
}

// ---------- storage ----------
function load(): DB {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    return normalizeDB({})
  }
  if (!raw) return normalizeDB({})
  try {
    return normalizeDB(JSON.parse(raw))
  } catch {
    try {
      localStorage.setItem(`${KEY}-corrupt`, raw) // keep the unreadable copy, just in case
    } catch {
      // ignore
    }
    return normalizeDB({})
  }
}

function save(db: DB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    throw new Error('Could not save to this browser. Is storage full or blocked?')
  }
}

export function lastBackup(): string | null {
  try {
    return localStorage.getItem(BACKUP_KEY)
  } catch {
    return null
  }
}

export function backupStale(iso: string | null): boolean {
  if (!iso) return true
  return Date.now() - new Date(iso).getTime() > 14 * 86_400_000
}

// ---------- the api (same shape the app already uses) ----------
export const api = {
  // attempts
  attempts: async (): Promise<Attempt[]> => load().attempts,

  addAttempt: async (body: NewAttempt): Promise<Attempt> => {
    const scores = validateScores(body.scores)
    const takenOn = (body.taken_on || todayStr()).trim()
    if (!DATE_RE.test(takenOn)) throw new Error('Pick a valid date.')
    const db = load()
    const attempt: Attempt = {
      id: nextId(db.attempts),
      taken_on: takenOn,
      label: body.label.trim(),
      scores,
      total: sum(scores),
      notes: body.notes.trim(),
    }
    db.attempts.push(attempt)
    db.attempts.sort((a, b) => a.taken_on.localeCompare(b.taken_on) || a.id - b.id)
    save(db)
    return attempt
  },

  deleteAttempt: async (id: number): Promise<{ ok: boolean }> => {
    const db = load()
    db.attempts = db.attempts.filter((a) => a.id !== id)
    db.journal = db.journal.map((j) => (j.attempt_id === id ? { ...j, attempt_id: null } : j))
    save(db)
    return { ok: true }
  },

  // settings
  settings: async (): Promise<Settings> => load().settings,

  saveSettings: async (s: Settings): Promise<Settings> => {
    const name = s.name.trim()
    if (name.length > 40) throw new Error('Name can be at most 40 characters.')
    if (s.subjects.length !== 4 || new Set(s.subjects).size !== 4) {
      throw new Error('Pick 4 different subjects.')
    }
    const target = Number(s.target)
    if (!Number.isFinite(target) || target < 0 || target > 400) {
      throw new Error('Target must be between 0 and 400.')
    }
    if (s.exam_date && !DATE_RE.test(s.exam_date)) throw new Error('Pick a valid exam date.')
    const db = load()
    db.settings = { name, subjects: s.subjects, target: Math.round(target), exam_date: s.exam_date }
    save(db)
    return db.settings
  },

  // check-ins
  checkins: async (): Promise<string[]> => load().checkins,

  checkIn: async (): Promise<string[]> => {
    const db = load()
    const t = todayStr()
    if (!db.checkins.includes(t)) db.checkins = [...db.checkins, t].sort()
    save(db)
    return db.checkins
  },

  // journal
  journal: async (): Promise<JournalEntry[]> => [...load().journal].sort((a, b) => b.id - a.id),

  addJournal: async (body: NewJournalEntry): Promise<JournalEntry> => {
    const subject = body.subject.trim()
    const topic = body.topic.trim()
    if (!subject) throw new Error('Pick a subject.')
    if (!topic) throw new Error('Add a topic.')
    const db = load()
    if (body.attempt_id !== null && !db.attempts.some((a) => a.id === body.attempt_id)) {
      throw new Error('That CBT no longer exists.')
    }
    const entry: JournalEntry = {
      id: nextId(db.journal),
      created_on: todayStr(),
      subject,
      topic,
      problem: body.problem.trim(),
      action: body.action.trim(),
      attempt_id: body.attempt_id,
      status: 'open',
    }
    db.journal.push(entry)
    save(db)
    return entry
  },

  updateJournal: async (
    id: number,
    patch: Partial<Pick<JournalEntry, 'subject' | 'topic' | 'problem' | 'action' | 'status'>>,
  ): Promise<JournalEntry> => {
    const db = load()
    const i = db.journal.findIndex((e) => e.id === id)
    if (i < 0) throw new Error('Entry not found.')
    const cur = db.journal[i]
    const next: JournalEntry = {
      ...cur,
      subject: trimOr(patch.subject, cur.subject),
      topic: trimOr(patch.topic, cur.topic),
      problem: trimOr(patch.problem, cur.problem),
      action: trimOr(patch.action, cur.action),
      status: patch.status ?? cur.status,
    }
    if (!next.subject || !next.topic) throw new Error('Subject and topic are required.')
    db.journal[i] = next
    save(db)
    return next
  },

  deleteJournal: async (id: number): Promise<{ ok: boolean }> => {
    const db = load()
    db.journal = db.journal.filter((e) => e.id !== id)
    save(db)
    return { ok: true }
  },

  // revision plans
  plans: async (): Promise<Plan[]> =>
    [...load().plans].sort((a, b) => a.planned_on.localeCompare(b.planned_on) || a.id - b.id),

  addPlan: async (body: NewPlan): Promise<Plan> => {
    const plannedOn = body.planned_on.trim()
    const subject = body.subject.trim()
    const topic = body.topic.trim()
    if (!DATE_RE.test(plannedOn)) throw new Error('Pick a valid date.')
    if (!subject) throw new Error('Pick a subject.')
    if (!topic) throw new Error('Add a topic to revise.')
    const db = load()
    const plan: Plan = {
      id: nextId(db.plans),
      planned_on: plannedOn,
      subject,
      topic,
      note: body.note.trim(),
      status: 'planned',
    }
    db.plans.push(plan)
    save(db)
    return plan
  },

  updatePlan: async (
    id: number,
    patch: Partial<Pick<Plan, 'planned_on' | 'subject' | 'topic' | 'note' | 'status'>>,
  ): Promise<Plan> => {
    const db = load()
    const i = db.plans.findIndex((p) => p.id === id)
    if (i < 0) throw new Error('Session not found.')
    const cur = db.plans[i]
    const next: Plan = {
      ...cur,
      planned_on: trimOr(patch.planned_on, cur.planned_on),
      subject: trimOr(patch.subject, cur.subject),
      topic: trimOr(patch.topic, cur.topic),
      note: trimOr(patch.note, cur.note),
      status: patch.status ?? cur.status,
    }
    if (!DATE_RE.test(next.planned_on)) throw new Error('Pick a valid date.')
    if (!next.subject || !next.topic) throw new Error('Subject and topic are required.')
    db.plans[i] = next
    save(db)
    return next
  },

  deletePlan: async (id: number): Promise<{ ok: boolean }> => {
    const db = load()
    db.plans = db.plans.filter((p) => p.id !== id)
    save(db)
    return { ok: true }
  },

  // backup and restore
  exportData: (): ExportFile => {
    const db = load()
    try {
      localStorage.setItem(BACKUP_KEY, new Date().toISOString())
    } catch {
      // ignore
    }
    return { app: 'jamb-tracker', version: 1, exported_on: todayStr(), ...db }
  },

  importData: async (raw: unknown): Promise<ImportSummary> => {
    if (!isObj(raw) || !('attempts' in raw || 'settings' in raw)) {
      throw new Error('That file does not look like a JAMB tracker backup.')
    }
    const db = normalizeDB(raw)
    save(db)
    return {
      attempts: db.attempts.length,
      checkins: db.checkins.length,
      journal: db.journal.length,
      plans: db.plans.length,
    }
  },
}