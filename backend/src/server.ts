import express, { type Request, type Response } from 'express'
import cors from 'cors'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createBackup } from './backup.js'

const PORT = Number(process.env.PORT) || 5001
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// ---------- database ----------
const DB_PATH =
  process.env.DB_PATH || path.join(import.meta.dirname, '..', 'tracker.db')

const db = new DatabaseSync(DB_PATH)

db.exec(`
  CREATE TABLE IF NOT EXISTS attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    taken_on TEXT NOT NULL,
    label TEXT NOT NULL DEFAULT '',
    scores TEXT NOT NULL,
    total INTEGER NOT NULL,
    notes TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS checkins (
    day TEXT PRIMARY KEY
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS journal (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_on TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    problem TEXT NOT NULL DEFAULT '',
    action TEXT NOT NULL DEFAULT '',
    attempt_id INTEGER,
    status TEXT NOT NULL DEFAULT 'open'
  );
  CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    planned_on TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'planned'
  );
`)

// ---------- types ----------
interface AttemptRow {
  id: number
  taken_on: string
  label: string
  scores: string
  total: number
  notes: string
}

interface JournalRow {
  id: number
  created_on: string
  subject: string
  topic: string
  problem: string
  action: string
  attempt_id: number | null
  status: string
}

interface PlanRow {
  id: number
  planned_on: string
  subject: string
  topic: string
  note: string
  status: string
}

interface Settings {
  name: string
  subjects: string[]
  target: number
  exam_date: string
}

const DEFAULT_SETTINGS: Settings = {
  name: 'Daven',
  subjects: ['English', 'Mathematics', 'Physics', 'Chemistry'],
  target: 300,
  exam_date: '',
}

// ---------- helpers ----------
const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD

const text = (value: unknown, fallback: string) =>
  value === undefined ? fallback : String(value).trim()

const toAttempt = (row: AttemptRow) => ({
  id: Number(row.id),
  taken_on: row.taken_on,
  label: row.label,
  scores: JSON.parse(row.scores) as Record<string, number>,
  total: Number(row.total),
  notes: row.notes,
})

const toJournal = (row: JournalRow) => ({
  id: Number(row.id),
  created_on: row.created_on,
  subject: row.subject,
  topic: row.topic,
  problem: row.problem,
  action: row.action,
  attempt_id: row.attempt_id === null ? null : Number(row.attempt_id),
  status: row.status,
})

const toPlan = (row: PlanRow) => ({
  id: Number(row.id),
  planned_on: row.planned_on,
  subject: row.subject,
  topic: row.topic,
  note: row.note,
  status: row.status,
})

const fail = (res: Response, message: string, status = 400) =>
  res.status(status).json({ error: message })

function readSettings(): Settings {
  const rows = db.prepare('SELECT key, value FROM settings').all() as unknown as {
    key: string
    value: string
  }[]
  const out: Record<string, unknown> = { ...DEFAULT_SETTINGS }
  for (const r of rows) out[r.key] = JSON.parse(r.value)
  return out as unknown as Settings
}

function allCheckins(): string[] {
  const rows = db.prepare('SELECT day FROM checkins ORDER BY day ASC').all() as unknown as {
    day: string
  }[]
  return rows.map((r) => r.day)
}

function snapshot() {
  const attempts = db.prepare('SELECT * FROM attempts ORDER BY id').all() as unknown as AttemptRow[]
  const journal = db.prepare('SELECT * FROM journal ORDER BY id').all() as unknown as JournalRow[]
  const plans = db.prepare('SELECT * FROM plans ORDER BY id').all() as unknown as PlanRow[]
  return {
    settings: readSettings(),
    attempts: attempts.map(toAttempt),
    checkins: allCheckins(),
    journal: journal.map(toJournal),
    plans: plans.map(toPlan),
  }
}

// ---------- app ----------
const backup = createBackup(snapshot)

const app = express()
app.use(cors())
app.use(express.json())

// after any successful change, schedule a git backup
app.use((req, res, next) => {
  if (req.method !== 'GET') {
    res.on('finish', () => {
      if (res.statusCode < 400) backup.schedule()
    })
  }
  next()
})

// attempts
app.get('/api/attempts', (_req: Request, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM attempts ORDER BY taken_on ASC, id ASC')
    .all() as unknown as AttemptRow[]
  res.json(rows.map(toAttempt))
})

app.post('/api/attempts', (req: Request, res: Response) => {
  const body = req.body ?? {}
  const scores = body.scores
  const takenOn = String(body.taken_on || today()).trim()

  if (
    typeof scores !== 'object' ||
    scores === null ||
    Array.isArray(scores) ||
    Object.keys(scores).length < 1 ||
    Object.keys(scores).length > 4
  ) {
    return fail(res, 'Provide scores for up to 4 subjects.')
  }

  const clean: Record<string, number> = {}
  for (const [subject, value] of Object.entries(scores)) {
    const num = Number(value)
    if (!Number.isFinite(num)) return fail(res, `Invalid score for ${subject}.`)
    const rounded = Math.round(num)
    if (rounded < 0 || rounded > 100) return fail(res, `${subject} must be between 0 and 100.`)
    clean[subject] = rounded
  }

  const total = Object.values(clean).reduce((sum, v) => sum + v, 0)

  const result = db
    .prepare('INSERT INTO attempts (taken_on, label, scores, total, notes) VALUES (?, ?, ?, ?, ?)')
    .run(
      takenOn,
      String(body.label ?? '').trim(),
      JSON.stringify(clean),
      total,
      String(body.notes ?? '').trim(),
    )

  const row = db
    .prepare('SELECT * FROM attempts WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as unknown as AttemptRow
  res.status(201).json(toAttempt(row))
})

app.delete('/api/attempts/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id)
  db.prepare('DELETE FROM attempts WHERE id = ?').run(id)
  // keep journal entries, just unlink them from the deleted CBT
  db.prepare('UPDATE journal SET attempt_id = NULL WHERE attempt_id = ?').run(id)
  res.json({ ok: true })
})

// settings
app.get('/api/settings', (_req: Request, res: Response) => {
  res.json(readSettings())
})

app.put('/api/settings', (req: Request, res: Response) => {
  const body = req.body ?? {}
  const subjects: unknown = body.subjects
  const target = Number(body.target)
  const examDate = String(body.exam_date ?? '')
  const name = body.name === undefined ? readSettings().name : String(body.name).trim()

  if (name.length < 1 || name.length > 40) {
    return fail(res, 'Name must be 1 to 40 characters.')
  }
  if (
    !Array.isArray(subjects) ||
    subjects.length !== 4 ||
    subjects.some((s) => typeof s !== 'string') ||
    new Set(subjects).size !== 4
  ) {
    return fail(res, 'Pick 4 different subjects.')
  }
  if (!Number.isFinite(target) || target < 0 || target > 400) {
    return fail(res, 'Target must be between 0 and 400.')
  }

  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
  )
  upsert.run('name', JSON.stringify(name))
  upsert.run('subjects', JSON.stringify(subjects))
  upsert.run('target', JSON.stringify(Math.round(target)))
  upsert.run('exam_date', JSON.stringify(examDate))

  res.json(readSettings())
})

// check-ins
app.get('/api/checkins', (_req: Request, res: Response) => {
  res.json(allCheckins())
})

app.post('/api/checkins', (_req: Request, res: Response) => {
  db.prepare('INSERT OR IGNORE INTO checkins (day) VALUES (?)').run(today())
  res.json(allCheckins())
})

// journal
app.get('/api/journal', (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM journal ORDER BY id DESC').all() as unknown as JournalRow[]
  res.json(rows.map(toJournal))
})

app.post('/api/journal', (req: Request, res: Response) => {
  const body = req.body ?? {}
  const subject = String(body.subject ?? '').trim()
  const topic = String(body.topic ?? '').trim()
  if (!subject) return fail(res, 'Pick a subject.')
  if (!topic) return fail(res, 'Add a topic.')

  let attemptId: number | null = null
  if (body.attempt_id !== null && body.attempt_id !== undefined && body.attempt_id !== '') {
    attemptId = Number(body.attempt_id)
    const exists = db.prepare('SELECT id FROM attempts WHERE id = ?').get(attemptId)
    if (!exists) return fail(res, 'That CBT no longer exists.')
  }

  const result = db
    .prepare(
      'INSERT INTO journal (created_on, subject, topic, problem, action, attempt_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    .run(
      today(),
      subject,
      topic,
      String(body.problem ?? '').trim(),
      String(body.action ?? '').trim(),
      attemptId,
      'open',
    )

  const row = db
    .prepare('SELECT * FROM journal WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as unknown as JournalRow
  res.status(201).json(toJournal(row))
})

app.patch('/api/journal/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT * FROM journal WHERE id = ?').get(id) as unknown as
    | JournalRow
    | undefined
  if (!row) return fail(res, 'Entry not found.', 404)

  const body = req.body ?? {}
  const status = body.status === undefined ? row.status : String(body.status)
  if (status !== 'open' && status !== 'revised') {
    return fail(res, 'Status must be open or revised.')
  }

  const subject = text(body.subject, row.subject)
  const topic = text(body.topic, row.topic)
  if (!subject || !topic) return fail(res, 'Subject and topic are required.')

  db.prepare(
    'UPDATE journal SET subject = ?, topic = ?, problem = ?, action = ?, status = ? WHERE id = ?',
  ).run(subject, topic, text(body.problem, row.problem), text(body.action, row.action), status, id)

  const updated = db.prepare('SELECT * FROM journal WHERE id = ?').get(id) as unknown as JournalRow
  res.json(toJournal(updated))
})

app.delete('/api/journal/:id', (req: Request, res: Response) => {
  db.prepare('DELETE FROM journal WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

// revision plans
app.get('/api/plans', (_req: Request, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM plans ORDER BY planned_on ASC, id ASC')
    .all() as unknown as PlanRow[]
  res.json(rows.map(toPlan))
})

app.post('/api/plans', (req: Request, res: Response) => {
  const body = req.body ?? {}
  const plannedOn = String(body.planned_on ?? '').trim()
  const subject = String(body.subject ?? '').trim()
  const topic = String(body.topic ?? '').trim()
  if (!DATE_RE.test(plannedOn)) return fail(res, 'Pick a valid date.')
  if (!subject) return fail(res, 'Pick a subject.')
  if (!topic) return fail(res, 'Add a topic to revise.')

  const result = db
    .prepare('INSERT INTO plans (planned_on, subject, topic, note, status) VALUES (?, ?, ?, ?, ?)')
    .run(plannedOn, subject, topic, String(body.note ?? '').trim(), 'planned')

  const row = db
    .prepare('SELECT * FROM plans WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as unknown as PlanRow
  res.status(201).json(toPlan(row))
})

app.patch('/api/plans/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT * FROM plans WHERE id = ?').get(id) as unknown as
    | PlanRow
    | undefined
  if (!row) return fail(res, 'Session not found.', 404)

  const body = req.body ?? {}
  const status = body.status === undefined ? row.status : String(body.status)
  if (status !== 'planned' && status !== 'done') {
    return fail(res, 'Status must be planned or done.')
  }
  const plannedOn = text(body.planned_on, row.planned_on)
  if (!DATE_RE.test(plannedOn)) return fail(res, 'Pick a valid date.')
  const subject = text(body.subject, row.subject)
  const topic = text(body.topic, row.topic)
  if (!subject || !topic) return fail(res, 'Subject and topic are required.')

  db.prepare(
    'UPDATE plans SET planned_on = ?, subject = ?, topic = ?, note = ?, status = ? WHERE id = ?',
  ).run(plannedOn, subject, topic, text(body.note, row.note), status, id)

  const updated = db.prepare('SELECT * FROM plans WHERE id = ?').get(id) as unknown as PlanRow
  res.json(toPlan(updated))
})

app.delete('/api/plans/:id', (req: Request, res: Response) => {
  db.prepare('DELETE FROM plans WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`JAMB tracker API running on port ${PORT}`)
  backup.schedule()
})