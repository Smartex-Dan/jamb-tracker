import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)

// default: a sibling folder of JAMB called JAMB-backup (override with BACKUP_DIR)
const DEFAULT_DIR = path.join(import.meta.dirname, '..', '..', '..', 'JAMB-backup')
const DELAY_MS = 20_000

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e))

export function createBackup(snapshot: () => unknown) {
  const dir = process.env.BACKUP_DIR ?? DEFAULT_DIR
  let timer: ReturnType<typeof setTimeout> | null = null
  let running = false
  let pending = false

  const git = (...args: string[]) => run('git', args, { cwd: dir })

  async function perform() {
    timer = null
    if (!existsSync(path.join(dir, '.git'))) {
      console.log(`[backup] ${dir} is not a git repository, skipping`)
      return
    }

    running = true
    try {
      await writeFile(path.join(dir, 'tracker-data.json'), `${JSON.stringify(snapshot(), null, 2)}\n`)

      const status = await git('status', '--porcelain')
      if (status.stdout.trim()) {
        await git('add', '-A')
        await git('commit', '-m', `Backup ${new Date().toLocaleString('en-GB')}`)
        console.log('[backup] committed new changes')
      }

      try {
        await git('push')
        console.log('[backup] pushed')
      } catch (e) {
        console.log(`[backup] push failed, will retry on the next change: ${msg(e)}`)
      }
    } catch (e) {
      console.log(`[backup] failed: ${msg(e)}`)
    } finally {
      running = false
      if (pending) {
        pending = false
        schedule()
      }
    }
  }

  function schedule() {
    if (running) {
      pending = true
      return
    }
    if (timer) clearTimeout(timer)
    timer = setTimeout(perform, DELAY_MS)
  }

  return { schedule }
}