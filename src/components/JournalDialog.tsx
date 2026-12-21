import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import CloseIcon from '@mui/icons-material/Close'
import SaveIcon from '@mui/icons-material/Save'
import type { Attempt, NewJournalEntry, Settings } from '../types'
import { C } from '../theme'
import { prettyDate } from '../utils'

interface Props {
  open: boolean
  settings: Settings
  attempts: Attempt[]
  initialAttemptId: number | null
  onClose: () => void
  onSubmit: (e: NewJournalEntry) => Promise<void>
}

function JournalForm({
  settings,
  attempts,
  initialAttemptId,
  onClose,
  onSubmit,
}: Omit<Props, 'open'>) {
  const [subject, setSubject] = useState(settings.subjects[0] ?? '')
  const [topic, setTopic] = useState('')
  const [problem, setProblem] = useState('')
  const [action, setAction] = useState('')
  const [attemptId, setAttemptId] = useState(initialAttemptId === null ? '' : String(initialAttemptId))
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setErr('')
    if (!subject) return setErr('Pick a subject.')
    if (!topic.trim()) return setErr('Add the topic you struggled with.')
    setSaving(true)
    try {
      await onSubmit({
        subject,
        topic: topic.trim(),
        problem: problem.trim(),
        action: action.trim(),
        attempt_id: attemptId === '' ? null : Number(attemptId),
      })
      onClose()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save.')
      setSaving(false)
    }
  }

  const numbered = attempts.map((a, i) => ({ a, n: i + 1 })).reverse()

  return (
    <>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField select label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} fullWidth>
              {settings.subjects.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="From which CBT? (optional)"
              value={attemptId}
              onChange={(e) => setAttemptId(e.target.value)}
              fullWidth
            >
              <MenuItem value="">Not linked to a CBT</MenuItem>
              {numbered.map(({ a, n }) => (
                <MenuItem key={a.id} value={String(a.id)}>
                  {`CBT #${String(n).padStart(2, '0')} • ${prettyDate(a.taken_on)}${a.label ? ` • ${a.label}` : ''}`}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <TextField
            label="Topic"
            placeholder="e.g. Trigonometric identities"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            fullWidth
          />
          <TextField
            label="What went wrong?"
            placeholder="e.g. Could not recall the double angle formulas"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            multiline
            minRows={2}
            fullWidth
          />
          <TextField
            label="What will you do about it?"
            placeholder="e.g. Revise identities and do 10 practice questions"
            value={action}
            onChange={(e) => setAction(e.target.value)}
            multiline
            minRows={2}
            fullWidth
          />

          {err && (
            <Alert severity="error" sx={{ borderRadius: '16px' }}>
              {err}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} sx={{ color: C.muted }}>
          Cancel
        </Button>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
          Save entry
        </Button>
      </DialogActions>
    </>
  )
}

export default function JournalDialog({ open, settings, attempts, initialAttemptId, onClose, onSubmit }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', px: 3, pt: 2.5, pb: 1 }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <AutoStoriesIcon sx={{ color: C.cyan }} />
          <Typography variant="h6">New journal entry</Typography>
        </Stack>
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </Stack>
      <JournalForm
        settings={settings}
        attempts={attempts}
        initialAttemptId={initialAttemptId}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </Dialog>
  )
}