import * as fs from 'node:fs/promises'
import { libraryInstalled } from './actions/chooseLibrary'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { progressSubpath } from './utils'

// What our patch to headless_setup.py saves every few seconds while setup
// runs: setup's own public job, with its items (the pack, then any state map).
type Item = {
  kind?: string
  title?: string
  state?: string
  bytes_done?: number
  bytes_total?: number
  rate_bps?: number
  eta_s?: number | null
  retry_in_s?: number
  error?: { message?: string } | null
}
type Snapshot = {
  at?: number
  job?: { state?: string; items?: Item[]; error?: { message?: string } | null }
}

// A snapshot older than this means setup is not running (the oneshot stopped
// or has not started yet).
const STALE_S = 120
const BAR_CELLS = 20

export type Progress = {
  result: 'starting' | 'success' | 'failure'
  message: string
}

const bar = (fraction: number) => {
  const full = Math.floor(Math.min(Math.max(fraction, 0), 1) * BAR_CELLS)
  return '▰'.repeat(full) + '▱'.repeat(BAR_CELLS - full)
}

const size = (bytes: number) => {
  const gb = bytes / 1e9
  if (gb >= 100) return `${Math.round(gb)} GB`
  if (gb >= 1) return `${gb.toFixed(1)} GB`
  return `${Math.round(bytes / 1e6)} MB`
}

const speed = (bps: number) =>
  bps >= 1e6 ? `${size(bps)}/s` : `${Math.max(1, Math.round(bps / 1e3))} KB/s`

const duration = (s: number) => {
  const m = Math.ceil(s / 60)
  if (m < 60) return i18n('${m} min', { m: String(m) })
  const h = Math.floor(m / 60)
  return i18n('${h} h ${m} min', { h: String(h), m: String(m % 60) })
}

const phase = (state: string | undefined) => {
  switch (state) {
    case 'downloading':
      return i18n('Downloading')
    case 'verifying':
      return i18n('Checking')
    case 'unpacking':
      return i18n('Unpacking')
    case 'activating':
      return i18n('Putting in place')
    case 'copying':
      return i18n('Copying')
    default:
      return i18n('Waiting to download')
  }
}

const label = (item: Item) => {
  const title = item.title ?? ''
  if (item.kind === 'pack') return i18n('${title} library', { title })
  if (item.kind === 'map') return i18n('${title} map', { title })
  return title
}

/** The line shown under the health checks for a snapshot, at time `now` (seconds). */
export function describe(snap: Snapshot | null, now: number): Progress {
  const job = snap?.job
  if (!job || !snap?.at) {
    return {
      result: 'starting',
      message: i18n('Getting ready to download the library'),
    }
  }
  if (job.state === 'failed') {
    const why =
      job.error?.message || job.items?.find((i) => i.error)?.error?.message
    return {
      result: 'failure',
      message: i18n(
        'The download stopped: ${why}. It tries again on the next start, carrying on where it left off.',
        {
          why: why || i18n('unknown error'),
        },
      ),
    }
  }
  if (job.state === 'done') {
    if (now - snap.at > STALE_S) {
      return {
        result: 'failure',
        message: i18n(
          'The download finished but the library is not in place. The Logs show why.',
        ),
      }
    }
    return {
      result: 'starting',
      message: i18n('Downloaded. Opening the library'),
    }
  }
  if (now - snap.at > STALE_S) {
    return {
      result: 'starting',
      message: i18n('Getting ready to carry on with the download'),
    }
  }

  const items = job.items ?? []
  const index = items.findIndex((i) => i.state !== 'done')
  const item = items[index]
  if (!item) {
    return {
      result: 'starting',
      message: i18n('Getting ready to download the library'),
    }
  }

  const done = item.bytes_done ?? 0
  const total = item.bytes_total ?? 0
  const fraction = total > 0 ? done / total : 0
  const parts = [
    `${phase(item.state)}: ${label(item)}${items.length > 1 ? ` (${index + 1}/${items.length})` : ''}`,
    `${bar(fraction)} ${Math.floor(fraction * 100)}%`,
  ]
  if (total > 0) {
    parts.push(
      i18n('${done} of ${total}', { done: size(done), total: size(total) }),
    )
  }
  if (item.retry_in_s) {
    parts.push(
      i18n('server busy, trying again in ${t}', {
        t: duration(item.retry_in_s),
      }),
    )
  } else if (item.rate_bps) {
    parts.push(speed(item.rate_bps))
    if (item.eta_s)
      parts.push(i18n('about ${t} left', { t: duration(item.eta_s) }))
  }
  return { result: 'starting', message: parts.join(' · ') }
}

/** The Library Download health check: success once a library is in place, otherwise the download's progress. */
export async function downloadProgress(): Promise<Progress> {
  if (await libraryInstalled()) {
    return {
      result: 'success',
      message: i18n('The library is downloaded and in place'),
    }
  }
  const snap = await fs
    .readFile(sdk.volumes.main.subpath(progressSubpath), 'utf-8')
    .then((s) => JSON.parse(s) as Snapshot)
    .catch(() => null)
  return describe(snap, Date.now() / 1000)
}
