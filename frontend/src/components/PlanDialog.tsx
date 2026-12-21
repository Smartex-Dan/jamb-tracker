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
import EventNoteIcon from '@mui/icons-material/EventNote'
import CloseIcon from '@mui/icons-material/Close'
import SaveIcon from '@mui/icons-material/Save'
import type { NewPlan, Settings } from '../types'
import { C } from '../theme'
import { todayStr } from '../utils'
import { tomorrowStr } from '../planner'

export interface PlanInitial {
  subject?: string
  topic?: string
  date?: string
}

interface Props {
  open: boolean
  settings: Settings
  initial: PlanInitial | null
  onClose: () => void
  onSubmit: (p: NewPlan) => Promise<void>
}

function PlanForm({ settings, initial, onClose, onSubmit }: Omit<Props, 'open'>) {
  const options = Array.from(new Set([...(initial?.subject ? [initial.subject] : []), ...settings.subjects]))
  const [date, setDate] = useState(initial?.date ?? todayStr())
  const [subject, setSubject] = useState(initial?.subject ?? settings.subjects[0] ?? '')
  const [topic, setTopic] = useState(initial?.topic ?? '')
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setErr('')
    if (!date) return setErr('Pick a date.')
    if (!subject) return setErr('Pick a subject.')
    if (!topic.trim()) return setErr('Add the topic you will revise.')
    setSaving(true)
    try {
      await onSubmit({ planned_on: date, subject, topic: topic.trim(), note: note.trim() })
      onClose()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save.')
      setSaving(false)
    }
  }

  return (
    <>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField select label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} fullWidth>
              {options.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
          </Stack>
          <Stack direction="row" spacing={1}>
            <Button size="small" onClick={() => setDate(todayStr())} sx={{ color: C.cyan }}>
              Today
            </Button>
            <Button size="small" onClick={() => setDate(tomorrowStr())} sx={{ color: C.cyan }}>
              Tomorrow
            </Button>
          </Stack>

          <TextField
            label="Topic to revise"
            placeholder="e.g. Trigonometric identities"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            fullWidth
          />
          <TextField
            label="Note (optional)"
            placeholder="e.g. 10 practice questions from past papers"
            value={note}
            onChange={(e) => setNote(e.target.value)}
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
          Save session
        </Button>
      </DialogActions>
    </>
  )
}

export default function PlanDialog({ open, settings, initial, onClose, onSubmit }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', px: 3, pt: 2.5, pb: 1 }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <EventNoteIcon sx={{ color: C.cyan }} />
          <Typography variant="h6">Plan a revision session</Typography>
        </Stack>
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </Stack>
      <PlanForm settings={settings} initial={initial} onClose={onClose} onSubmit={onSubmit} />
    </Dialog>
  )
}