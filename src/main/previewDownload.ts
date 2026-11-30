import { join } from 'node:path'
import { type DownloadInfo, canOpen, safeName, uniqueName } from '../shared/downloads'

/** The part of Electron's DownloadItem this uses. */
interface Item {
  getFilename(): string
  setSavePath(path: string): void
  getReceivedBytes(): number
  getTotalBytes(): number
  cancel(): void
  on(event: 'updated', cb: (e: unknown, state: 'progressing' | 'interrupted') => void): unknown
  once(event: 'done', cb: (e: unknown, state: 'completed' | 'cancelled' | 'interrupted') => void): unknown
}
interface Host {
  send(channel: string, info: DownloadInfo): void
  isDestroyed(): boolean
}
export interface DownloadDeps {
  dir: () => string
  exists: (path: string) => boolean
  open: (path: string) => Promise<string>
  show: (path: string) => void
  newId: () => string
}
export const DOWNLOAD_CHANNEL = 'preview-download'
// A page can start downloads without a click: past this many still coming in, the next is stopped, so one cannot fill the disk with a flood.
const MAX_COMING_IN = 10
// Finished downloads kept so Open and Show in folder keep working; the oldest go first.
const MAX_KEPT = 200

/**
 * Files a page in Preview downloads: saved without a dialog in the Downloads folder under a safe name, never over another file, and reported to the window that holds the page.
 * The renderer names a download only by its id; the path stays here, and a file that can run code is never opened, only shown in its folder.
 */
export function createDownloads(deps: DownloadDeps) {
  const known = new Map<string, { item: Item | null; path: string; info: DownloadInfo }>()
  // Names of downloads still coming in: their files do not exist yet, so a second one under the same name would take the same path.
  const reserved = new Set<string>()

  function take(item: Item, host: Host) {
    if ([...known.values()].filter((d) => d.item).length >= MAX_COMING_IN) return item.cancel()
    const dir = deps.dir()
    const name = uniqueName(safeName(item.getFilename()), (n) => reserved.has(join(dir, n)) || deps.exists(join(dir, n)))
    const path = join(dir, name)
    reserved.add(path)
    item.setSavePath(path)
    const id = deps.newId()
    const info = (state: DownloadInfo['state']): DownloadInfo => ({ id, name, state, received: item.getReceivedBytes(), total: Math.max(0, item.getTotalBytes()), canOpen: canOpen(name) })
    const entry: { item: Item | null; path: string; info: DownloadInfo } = { item, path, info: info('progressing') }
    known.set(id, entry)
    if (known.size > MAX_KEPT) known.delete(known.keys().next().value!)
    const say = (state: DownloadInfo['state']) => {
      entry.info = info(state)
      if (!host.isDestroyed()) host.send(DOWNLOAD_CHANNEL, entry.info)
    }
    say('progressing')
    item.on('updated', (_e, state) => say(state === 'progressing' ? 'progressing' : 'failed'))
    item.once('done', (_e, state) => {
      reserved.delete(path)
      entry.item = null
      say(state === 'completed' ? 'done' : state === 'cancelled' ? 'cancelled' : 'failed')
    })
  }

  function act(id: string, what: 'open' | 'show' | 'cancel') {
    const d = known.get(id)
    if (!d) return
    if (what === 'cancel') return d.info.state === 'progressing' ? d.item?.cancel() : undefined
    if (d.info.state !== 'done') return
    if (what === 'show') return deps.show(d.path)
    if (d.info.canOpen) void deps.open(d.path)
  }

  return { take, act }
}
