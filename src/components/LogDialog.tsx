import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import EditNoteIcon from '@mui/icons-material/EditNote'
import CloseIcon from '@mui/icons-material/Close'
import SaveIcon from '@mui/icons-material/Save'
import type { NewAttempt, Settings } from '../types'
import { C } from '../theme'
import { subjectColor, todayStr } from '../utils'

interface Props {
  open: boolean
  settings: Settings
  onClose: () => void
  onSubmit: (a: NewAttempt) => Promise<void>
}

function LogForm({
  settings,
  onClose,
  onSubmit,
}: {
  settings: Settings
  onClose: () => void
  onSubmit: (a: NewAttempt) => Promise<void>
}) {
  const [takenOn, setTakenOn] = useState(todayStr())
  const [label, setLabel] = useState('')
  const [notes, setNotes] = useState('')
  const [scores, setScores] = useState<Record<string, string>>({})
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)

  const total = settings.subjects.reduce((sum, s) => sum + (Number(scores[s]) || 0), 0)

  async function handleSave() {
    setErr('')
    const clean: Record<string, number> = {}
    for (const s of settings.subjects) {
      const raw = scores[s]
      if (raw === undefined || raw === '') return setErr(`Enter a score for ${s}.`)
      const n = Number(raw)
      if (!Number.isFinite(n) || n < 0 || n > 100) return setErr(`${s} must be between 0 and 100.`)
      clean[s] = Math.round(n)
    }
    setSaving(true)
    try {
      await onSubmit({ taken_on: takenOn, label, scores: clean, notes })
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
            <TextField
              label="Date"
              type="date"
              value={takenOn}
              onChange={(e) => setTakenOn(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              label="Label (e.g. Mock 3)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              fullWidth
            />
          </Stack>

          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {settings.subjects.map((s) => (
              <TextField
                key={s}
                label={`${s} /100`}
                type="number"
                value={scores[s] ?? ''}
                onChange={(e) => setScores({ ...scores, [s]: e.target.value })}
                slotProps={{
                  htmlInput: { min: 0, max: 100 },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            bgcolor: subjectColor(settings.subjects, s),
                          }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            ))}
          </Box>

          <TextField
            label="Notes (topics you struggled with)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            multiline
            minRows={2}
          />

          {err && (
            <Alert severity="error" sx={{ borderRadius: '16px' }}>
              {err}
            </Alert>
          )}

          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
              <CircularProgress
                variant="determinate"
                value={100}
                size={84}
                thickness={5}
                sx={{ color: 'rgba(255,255,255,0.08)', position: 'absolute' }}
              />
              <CircularProgress
                variant="determinate"
                value={total / 4}
                size={84}
                thickness={5}
                sx={{ color: C.cyan }}
              />
              <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                <Typography variant="h6">{total}</Typography>
              </Box>
            </Box>
            <Box>
              <Typography sx={{ color: C.muted, fontWeight: 700, fontSize: 13 }}>Aggregate</Typography>
              <Typography variant="h6">{total} / 400</Typography>
            </Box>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} sx={{ color: C.muted }}>
          Cancel
        </Button>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
          Save attempt
        </Button>
      </DialogActions>
    </>
  )
}

export default function LogDialog({ open, settings, onClose, onSubmit }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', px: 3, pt: 2.5, pb: 1 }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <EditNoteIcon sx={{ color: C.cyan }} />
          <Typography variant="h6">Log a CBT attempt</Typography>
        </Stack>
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </Stack>
      <LogForm settings={settings} onClose={onClose} onSubmit={onSubmit} />
    </Dialog>
  )
}