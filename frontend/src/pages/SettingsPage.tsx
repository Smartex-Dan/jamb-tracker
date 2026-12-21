import { useState } from 'react'
import { Alert, Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material'
import TuneIcon from '@mui/icons-material/Tune'
import SaveIcon from '@mui/icons-material/Save'
import DownloadIcon from '@mui/icons-material/Download'
import BackupIcon from '@mui/icons-material/Backup'
import type { Attempt, Settings } from '../types'
import { C } from '../theme'
import { SUBJECT_OPTIONS, attemptsToCsv, downloadFile, todayStr } from '../utils'
import { GlowCard, SectionTitle } from '../components/ui'

interface Props {
  settings: Settings
  attempts: Attempt[]
  checkins: string[]
  onSave: (s: Settings) => Promise<void>
}

export default function SettingsPage({ settings, attempts, checkins, onSave }: Props) {
  const [name, setName] = useState(settings.name)
  const [subjects, setSubjects] = useState<string[]>(settings.subjects)
  const [target, setTarget] = useState(String(settings.target))
  const [examDate, setExamDate] = useState(settings.exam_date)
  const [err, setErr] = useState('')
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    setErr('')
    setSaved(false)
    const cleanName = name.trim()
    if (cleanName.length < 1 || cleanName.length > 40) return setErr('Name must be 1 to 40 characters.')
    if (new Set(subjects).size !== 4) return setErr('Pick 4 different subjects.')
    const t = Number(target)
    if (!Number.isFinite(t) || t < 0 || t > 400) return setErr('Target must be 0 to 400.')
    try {
      await onSave({ name: cleanName, subjects, target: Math.round(t), exam_date: examDate })
      setSaved(true)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save.')
    }
  }

  function exportCsv() {
    downloadFile(`jamb-tracker-${todayStr()}.csv`, attemptsToCsv(attempts), 'text/csv')
  }

  function exportJson() {
    const payload = { exported_on: todayStr(), settings, attempts, checkins }
    downloadFile(`jamb-tracker-${todayStr()}.json`, JSON.stringify(payload, null, 2), 'application/json')
  }

  return (
    <Stack spacing={2.5}>
      <Typography variant="h5">Settings</Typography>

      <GlowCard glow={C.cyan}>
        <SectionTitle icon={<TuneIcon />} title="You and your exam" />
        <Stack spacing={2}>
          <TextField label="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          {subjects.map((s, i) => (
            <TextField
              key={i}
              select
              label={`Subject ${i + 1}`}
              value={s}
              onChange={(e) => setSubjects(subjects.map((x, j) => (j === i ? e.target.value : x)))}
            >
              {SUBJECT_OPTIONS.map((o) => (
                <MenuItem key={o} value={o}>
                  {o}
                </MenuItem>
              ))}
            </TextField>
          ))}
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField
              label="Target aggregate (/400)"
              type="number"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <TextField
              label="Exam date"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>
          {err && (
            <Alert severity="error" sx={{ borderRadius: '16px' }}>
              {err}
            </Alert>
          )}
          {saved && (
            <Alert severity="success" sx={{ borderRadius: '16px' }}>
              Settings saved.
            </Alert>
          )}
          <Box>
            <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave}>
              Save settings
            </Button>
          </Box>
        </Stack>
      </GlowCard>

      <GlowCard glow={C.lime}>
        <SectionTitle icon={<BackupIcon />} title="Export and backup" />
        <Typography sx={{ color: C.muted, mb: 2 }}>
          Download your records any time. The server also backs up your data to your private git repo
          automatically whenever something changes.
        </Typography>
        <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={exportCsv} disabled={!attempts.length}>
            Export CSV
          </Button>
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={exportJson}>
            Export JSON
          </Button>
        </Stack>
      </GlowCard>
    </Stack>
  )
}