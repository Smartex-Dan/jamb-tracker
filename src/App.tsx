import { useEffect, useState } from 'react'
import { Alert, Box, CircularProgress, IconButton, Snackbar, Stack, Typography } from '@mui/material'
import SchoolIcon from '@mui/icons-material/School'
import SettingsIcon from '@mui/icons-material/Settings'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import { api } from './api'
import type { Attempt, JournalEntry, NewAttempt, NewJournalEntry, Settings } from './types'
import { C, GRAD } from './theme'
import { computeBadges, type Badge } from './badges'
import BottomNav, { type Tab } from './components/BottomNav'
import LogDialog from './components/LogDialog'
import JournalDialog from './components/JournalDialog'
import Home from './pages/Home'
import Performance from './pages/Performance'
import History from './pages/History'
import Journal from './pages/Journal'
import SettingsPage from './pages/SettingsPage'

const SEEN_KEY = 'jamb_seen_badges'

function readSeen(): string[] | null {
  try {
    const raw = localStorage.getItem(SEEN_KEY)
    return raw ? (JSON.parse(raw) as string[]) : null
  } catch {
    return null
  }
}

function writeSeen(ids: string[]) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids))
  } catch {
    // storage unavailable, ignore
  }
}

export default function App() {
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [checkins, setCheckins] = useState<string[]>([])
  const [journal, setJournal] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('home')
  const [logOpen, setLogOpen] = useState(false)
  const [journalOpen, setJournalOpen] = useState(false)
  const [journalFor, setJournalFor] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([api.attempts(), api.settings(), api.checkins(), api.journal()])
      .then(([a, s, c, j]) => {
        if (cancelled) return
        setAttempts(a)
        setSettings(s)
        setCheckins(c)
        setJournal(j)
        // first run: record what is already earned so only new unlocks pop up
        if (readSeen() === null) {
          writeSeen(
            computeBadges(a, c, j, s)
              .filter((b) => b.unlocked)
              .map((b) => b.id),
          )
        }
      })
      .catch(() => {
        if (!cancelled) setError('Cannot reach the backend. Is the API running on port 5001?')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const badges: Badge[] = settings ? computeBadges(attempts, checkins, journal, settings) : []

  function announce(next: Badge[]) {
    const unlocked = next.filter((b) => b.unlocked)
    const seen = readSeen() ?? []
    const fresh = unlocked.filter((b) => !seen.includes(b.id))
    if (fresh.length) {
      writeSeen(Array.from(new Set([...seen, ...unlocked.map((b) => b.id)])))
      setToast(fresh.map((b) => b.title).join(', '))
    }
  }

  async function addAttempt(body: NewAttempt) {
    await api.addAttempt(body)
    const next = await api.attempts()
    setAttempts(next)
    if (settings) announce(computeBadges(next, checkins, journal, settings))
  }

  async function removeAttempt(id: number) {
    if (!window.confirm('Delete this attempt?')) return
    await api.deleteAttempt(id)
    setAttempts((prev) => prev.filter((a) => a.id !== id))
    setJournal(await api.journal())
  }

  async function saveSettings(s: Settings) {
    setSettings(await api.saveSettings(s))
  }

  async function handleCheckIn() {
    const next = await api.checkIn()
    setCheckins(next)
    if (settings) announce(computeBadges(attempts, next, journal, settings))
  }

  function openJournal(attemptId: number | null) {
    setJournalFor(attemptId)
    setJournalOpen(true)
  }

  async function addJournal(body: NewJournalEntry) {
    const entry = await api.addJournal(body)
    setJournal((prev) => [entry, ...prev])
  }

  async function toggleJournal(id: number, status: 'open' | 'revised') {
    const updated = await api.updateJournal(id, { status })
    const next = journal.map((e) => (e.id === id ? updated : e))
    setJournal(next)
    if (settings) announce(computeBadges(attempts, checkins, next, settings))
  }

  async function removeJournal(id: number) {
    if (!window.confirm('Delete this journal entry?')) return
    await api.deleteJournal(id)
    setJournal((prev) => prev.filter((e) => e.id !== id))
  }

  return (
    <>
      <Box sx={{ maxWidth: 760, mx: 'auto', px: 2, pt: 2.5, pb: 20 }}>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: '14px',
                background: GRAD,
                display: 'grid',
                placeItems: 'center',
                color: '#03181F',
                boxShadow: '0 8px 22px rgba(34,211,238,0.35)',
              }}
            >
              <SchoolIcon />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 20, lineHeight: 1.1 }}>JAMB 2027</Typography>
              <Typography sx={{ fontWeight: 700, fontSize: 15, color: C.cyan, lineHeight: 1.2 }}>
                Score Tracker
              </Typography>
            </Box>
          </Stack>
          <IconButton
            aria-label="Settings"
            onClick={() => setTab('settings')}
            sx={{ border: `1px solid ${C.border}`, bgcolor: 'rgba(255,255,255,0.04)', borderRadius: '14px' }}
          >
            <SettingsIcon />
          </IconButton>
        </Stack>

        {loading && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <CircularProgress color="secondary" />
          </Box>
        )}
        {error && (
          <Alert severity="error" sx={{ borderRadius: '16px' }}>
            {error}
          </Alert>
        )}

        {settings && (
          <>
            {tab === 'home' && (
              <Home
                attempts={attempts}
                settings={settings}
                checkins={checkins}
                badges={badges}
                onCheckIn={handleCheckIn}
                onLog={() => setLogOpen(true)}
                goTo={setTab}
              />
            )}
            {tab === 'performance' && <Performance attempts={attempts} settings={settings} />}
            {tab === 'history' && (
              <History
                attempts={attempts}
                settings={settings}
                checkins={checkins}
                journal={journal}
                onDelete={removeAttempt}
                onJournal={(id) => openJournal(id)}
              />
            )}
            {tab === 'journal' && (
              <Journal
                entries={journal}
                attempts={attempts}
                settings={settings}
                onAdd={openJournal}
                onToggle={toggleJournal}
                onDelete={removeJournal}
              />
            )}
            {tab === 'settings' && (
              <SettingsPage settings={settings} attempts={attempts} checkins={checkins} onSave={saveSettings} />
            )}
          </>
        )}
      </Box>

      <BottomNav tab={tab} onTab={setTab} onLog={() => setLogOpen(true)} />

      {settings && (
        <>
          <LogDialog open={logOpen} settings={settings} onClose={() => setLogOpen(false)} onSubmit={addAttempt} />
          <JournalDialog
            open={journalOpen}
            settings={settings}
            attempts={attempts}
            initialAttemptId={journalFor}
            onClose={() => setJournalOpen(false)}
            onSubmit={addJournal}
          />
        </>
      )}

      <Snackbar
        open={toast !== null}
        autoHideDuration={5000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          icon={<EmojiEventsIcon />}
          onClose={() => setToast(null)}
          sx={{
            bgcolor: C.cardHi,
            color: C.text,
            border: `1px solid ${C.lime}`,
            borderRadius: '16px',
            '& .MuiAlert-icon': { color: C.lime },
          }}
        >
          Achievement unlocked: {toast}
        </Alert>
      </Snackbar>
    </>
  )
}