import { useRef, useState, type ChangeEvent } from 'react'
import { Alert, Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material'
import TuneIcon from '@mui/icons-material/Tune'
import SaveIcon from '@mui/icons-material/Save'
import DownloadIcon from '@mui/icons-material/Download'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import BackupIcon from '@mui/icons-material/Backup'
import type { Attempt, Settings } from '../types'
import type { ImportSummary } from '../api'
import { C } from '../theme'
import { SUBJECT_OPTIONS, attemptsToCsv, downloadFile, todayStr } from '../utils'
import { GlowCard, SectionTitle } from '../components/ui'

interface Props {
  settings: Settings
  attempts: Attempt[]
  backupAt: string | null
  onSave: (s: Settings) => Promise<void>
  onExport: () => void
  onImport: (raw: unknown) => Promise<ImportSummary>
}

export default function SettingsPage({ settings, attempts, backupAt, onSave, onExport, onImport }: Props) {
  const [name, setName] = useState(settings.name)
  const [subjects, setSubjects] = useState<string[]>(settings.subjects)
  const [target, setTarget] = useState(String(settings.target))
  const [examDate, setExamDate] = useState(settings.exam_date)
  const [err, setErr] = useState('')
  const [saved, setSaved] = useState(false)
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleSave() {
    setErr('')
    setSaved(false)
    const cleanName = name.trim()
    if (cleanName.length > 40) return setErr('Name can be at most 40 characters.')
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

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!window.confirm('Importing replaces ALL data currently in this browser. Continue?')) return
    setImportMsg(null)
    try {
      const raw: unknown = JSON.parse(await file.text())
      const s = await onImport(raw)
      setImportMsg({
        ok: true,
        text: `Imported ${s.attempts} CBTs, ${s.checkins} check-ins, ${s.journal} journal entries and ${s.plans} revision sessions.`,
      })
    } catch (error) {
      setImportMsg({
        ok: false,
        text:
          error instanceof SyntaxError
            ? 'That file is not valid JSON.'
            : error instanceof Error
              ? error.message
              : 'Could not import that file.',
      })
    }
  }

  function exportCsv() {
    downloadFile(`jamb-tracker-${todayStr()}.csv`, attemptsToCsv(attempts), 'text/csv')
  }

  const backupText = backupAt
    ? `Last backup: ${new Date(backupAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
    : 'No backup yet'

  return (
    <Stack spacing={2.5}>
      <Typography variant="h5">Settings</Typography>

      <GlowCard glow={C.cyan}>
        <SectionTitle icon={<TuneIcon />} title="You and your exam" />
        <Stack spacing={2}>
          <TextField label="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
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
        <SectionTitle icon={<BackupIcon />} title="Backup and restore" />
        <Typography sx={{ color: C.muted, mb: 0.5 }}>
          Your records live only in this browser on this device. Clearing the browser's site data deletes them, so
          download a backup now and then. You can restore it here, or on another device.
        </Typography>
        <Typography sx={{ fontWeight: 700, mb: 2 }}>{backupText}</Typography>

        <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={onExport}>
            Download backup
          </Button>
          <Button
            variant="outlined"
            startIcon={<UploadFileIcon />}
            onClick={() => fileRef.current?.click()}
            sx={{ color: C.cyan, borderColor: C.border }}
          >
            Restore from backup
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={exportCsv}
            disabled={!attempts.length}
            sx={{ color: C.muted, borderColor: C.border }}
          >
            CBTs as CSV
          </Button>
        </Stack>

        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleFile} />

        {importMsg && (
          <Alert severity={importMsg.ok ? 'success' : 'error'} sx={{ mt: 2, borderRadius: '16px' }}>
            {importMsg.text}
          </Alert>
        )}
      </GlowCard>
    </Stack>
  )
}