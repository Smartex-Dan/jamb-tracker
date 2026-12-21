export interface Attempt {
  id: number
  taken_on: string
  label: string
  scores: Record<string, number>
  total: number
  notes: string
}

export interface Settings {
  name: string
  subjects: string[]
  target: number
  exam_date: string
}

export interface NewAttempt {
  taken_on: string
  label: string
  scores: Record<string, number>
  notes: string
}

export interface JournalEntry {
  id: number
  created_on: string
  subject: string
  topic: string
  problem: string
  action: string
  attempt_id: number | null
  status: 'open' | 'revised'
}

export interface NewJournalEntry {
  subject: string
  topic: string
  problem: string
  action: string
  attempt_id: number | null
}

export interface Plan {
  id: number
  planned_on: string
  subject: string
  topic: string
  note: string
  status: 'planned' | 'done'
}

export interface NewPlan {
  planned_on: string
  subject: string
  topic: string
  note: string
}