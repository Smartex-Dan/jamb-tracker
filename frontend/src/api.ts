import type {
  Attempt,
  JournalEntry,
  NewAttempt,
  NewJournalEntry,
  NewPlan,
  Plan,
  Settings,
} from './types'

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || 'Request failed')
  }
  return res.json()
}

export const api = {
  attempts: () => req<Attempt[]>('/api/attempts'),
  addAttempt: (body: NewAttempt) =>
    req<Attempt>('/api/attempts', { method: 'POST', body: JSON.stringify(body) }),
  deleteAttempt: (id: number) =>
    req<{ ok: boolean }>(`/api/attempts/${id}`, { method: 'DELETE' }),

  settings: () => req<Settings>('/api/settings'),
  saveSettings: (s: Settings) =>
    req<Settings>('/api/settings', { method: 'PUT', body: JSON.stringify(s) }),

  checkins: () => req<string[]>('/api/checkins'),
  checkIn: () => req<string[]>('/api/checkins', { method: 'POST' }),

  journal: () => req<JournalEntry[]>('/api/journal'),
  addJournal: (body: NewJournalEntry) =>
    req<JournalEntry>('/api/journal', { method: 'POST', body: JSON.stringify(body) }),
  updateJournal: (
    id: number,
    patch: Partial<Pick<JournalEntry, 'subject' | 'topic' | 'problem' | 'action' | 'status'>>,
  ) => req<JournalEntry>(`/api/journal/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteJournal: (id: number) =>
    req<{ ok: boolean }>(`/api/journal/${id}`, { method: 'DELETE' }),

  plans: () => req<Plan[]>('/api/plans'),
  addPlan: (body: NewPlan) =>
    req<Plan>('/api/plans', { method: 'POST', body: JSON.stringify(body) }),
  updatePlan: (
    id: number,
    patch: Partial<Pick<Plan, 'planned_on' | 'subject' | 'topic' | 'note' | 'status'>>,
  ) => req<Plan>(`/api/plans/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deletePlan: (id: number) => req<{ ok: boolean }>(`/api/plans/${id}`, { method: 'DELETE' }),
}