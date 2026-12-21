import { useEffect, useState } from 'react'
import { Alert, Box, Button, CircularProgress, IconButton, Snackbar, Stack, Typography } from '@mui/material'
import SchoolIcon from '@mui/icons-material/School'
import SettingsIcon from '@mui/icons-material/Settings'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import { api, backupStale, lastBackup, type ImportSummary } from './api'
import type { Attempt, JournalEntry, NewAttempt, NewJournalEntry, NewPlan, Plan, Settings } from './types'
import { C, GRAD } from './theme'
import { computeBadges, type Badge } from './badges'
import { downloadFile, todayStr } from './utils'
import { tomorrowStr } from './planner'
import BottomNav, { type Tab } from './components/BottomNav'
import LogDialog from './components/LogDialog'
import JournalDialog from './components/JournalDialog'
import PlanDialog, { type PlanInitial } from './components/PlanDialog'
import Home from './pages/Home'
import Performance from './pages/Performance'
import History from './pages/History'
import Journal, { type JournalView } from './pages/Journal'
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

function readAll() {
  return Promise.all([api.attempts(), api.settings(), api.checkins(), api.journal(), api.plans()])
}

const sortPlans = (xs: Plan[]) =>
  [...xs].sort((a, b) => a.planned_on.localeCompare(b.planned_on) || a.id - b.id)

export default function App() {
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [checkins, setCheckins] = useState<string[]>([])
  const [journal, setJournal] = useState<JournalEntry[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('home')
  const [logOpen, setLogOpen] = useState(false)
  const [journalOpen, setJournalOpen] = useState(false)
  const [journalFor, setJournalFor] = useState<number | null>(null)
  const [journalView, setJournalView] = useState<JournalView>('entries')
  const [planOpen, setPlanOpen] = useState(false)
  const [planInitial, setPlanInitial] = useState<PlanInitial | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [backupAt, setBackupAt] = useState<string | null>(lastBackup())
  const [bannerHidden, setBannerHidden] = useState(false)
  const [dataVersion, setDataVersion] = useState(0)

  useEffect(() => {
    let cancelled = false
    readAll()
      .then(([a, s, c, j, p]) => {
        if (cancelled) return
        setAttempts(a)
        setSettings(s)
        setCheckins(c)
        setJournal(j)
        setPlans(p)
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
        if (!cancelled) setError('Could not read your saved data from this browser.')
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

  // ----- attempts -----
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

  // ----- settings, check-in -----
  async function saveSettings(s: Settings) {
    setSettings(await api.saveSettings(s))
  }

  async function handleCheckIn() {
    const next = await api.checkIn()
    setCheckins(next)
    if (settings) announce(computeBadges(attempts, next, journal, settings))
  }

  // ----- journal -----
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

  // ----- revision plans -----
  function openPlan(initial: PlanInitial | null) {
    setPlanInitial(initial)
    setPlanOpen(true)
  }

  async function addPlan(body: NewPlan) {
    const plan = await api.addPlan(body)
    setPlans((prev) => sortPlans([...prev, plan]))
  }

  async function togglePlan(id: number, status: 'planned' | 'done') {
    const updated = await api.updatePlan(id, { status })
    setPlans((prev) => prev.map((p) => (p.id === id ? updated : p)))
  }

  async function removePlan(id: number) {
    if (!window.confirm('Delete this revision session?')) return
    await api.deletePlan(id)
    setPlans((prev) => prev.filter((p) => p.id !== id))
  }

  function openPlanner() {
    setJournalView('planner')
    setTab('journal')
  }

  // ----- backup and restore -----
  function exportBackup() {
    const data = api.exportData()
    downloadFile(`jamb-tracker-backup-${todayStr()}.json`, JSON.stringify(data, null, 2), 'application/json')
    setBackupAt(lastBackup())
  }

  async function importData(raw: unknown): Promise<ImportSummary> {
    const summary = await api.importData(raw)
    const [a, s, c, j, p] = await readAll()
    setAttempts(a)
    setSettings(s)
    setCheckins(c)
    setJournal(j)
    setPlans(p)
    writeSeen(
      computeBadges(a, c, j, s)
        .filter((b) => b.unlocked)
        .map((b) => b.id),
    )
    setDataVersion((v) => v + 1)
    return summary
  }

  const showBackupBanner = settings !== null && attempts.length > 0 && backupStale(backupAt) && !bannerHidden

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

        {showBackupBanner && (
          <Alert
            severity="info"
            sx={{
              mb: 2.5,
              borderRadius: '16px',
              bgcolor: C.cardHi,
              color: C.text,
              border: `1px solid ${C.border}`,
              '& .MuiAlert-icon': { color: C.cyan },
            }}
            action={
              <Button
                size="small"
                onClick={() => {
                  setTab('settings')
                  setBannerHidden(true)
                }}
                sx={{ color: C.cyan, fontWeight: 700 }}
              >
                Back up
              </Button>
            }
          >
            Your records live only in this browser. Download a backup so you never lose them.
          </Alert>
        )}

        {settings && (
          <>
            {tab === 'home' && (
              <Home
                attempts={attempts}
                settings={settings}
                checkins={checkins}
                plans={plans}
                badges={badges}
                onCheckIn={handleCheckIn}
                onLog={() => setLogOpen(true)}
                onPlan={() => openPlan(null)}
                onTogglePlan={togglePlan}
                onOpenPlanner={openPlanner}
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
                plans={plans}
                onDelete={removeAttempt}
                onJournal={(id) => openJournal(id)}
              />
            )}
            {tab === 'journal' && (
              <Journal
                entries={journal}
                attempts={attempts}
                settings={settings}
                plans={plans}
                view={journalView}
                onView={setJournalView}
                onAdd={openJournal}
                onToggle={toggleJournal}
                onDelete={removeJournal}
                onSchedule={(e) => openPlan({ subject: e.subject, topic: e.topic, date: tomorrowStr() })}
                onAddPlan={() => openPlan(null)}
                onTogglePlan={togglePlan}
                onDeletePlan={removePlan}
              />
            )}
            {tab === 'settings' && (
              <SettingsPage
                key={dataVersion}
                settings={settings}
                attempts={attempts}
                backupAt={backupAt}
                onSave={saveSettings}
                onExport={exportBackup}
                onImport={importData}
              />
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
          <PlanDialog
            open={planOpen}
            settings={settings}
            initial={planInitial}
            onClose={() => setPlanOpen(false)}
            onSubmit={addPlan}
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