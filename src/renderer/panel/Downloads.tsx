import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { DownloadInfo } from '../../shared/downloads'
import { OutlineIcon } from './IconButton'
import { clearFinished, percent, sizeText, withDownload } from './downloadList'

// The list is the window's, not one page's: it holds this run's downloads whichever Preview they came from, as a browser's does.
let list: DownloadInfo[] = []
const listeners = new Set<() => void>()
const set = (next: DownloadInfo[]) => ((list = next), listeners.forEach((l) => l()))
// Every menu in the window is told of a new download, whichever Preview pane is on show: the one that is seen opens its list.
const newOnes = new Set<() => void>()
export const resetDownloads = () => set([])

/** The window's downloads. A new one is told to `onNew`, so the menu can open on the list and a finished file is seen. */
export function useDownloads(onNew: () => void): DownloadInfo[] {
  const items = useSyncExternalStore((cb) => (listeners.add(cb), () => void listeners.delete(cb)), () => list)
  const told = useRef(onNew)
  told.current = onNew
  useEffect(() => {
    const tell = () => told.current()
    newOnes.add(tell)
    const off = window.aw.onPreviewDownload((d) => {
      // A new one opens the list; progress on one already there does not.
      if (!list.some((x) => x.id === d.id)) newOnes.forEach((f) => f())
      set(withDownload(list, d))
    })
    return () => (newOnes.delete(tell), off())
  }, [])
  return items
}

/** The list inside the Preview menu: every file a page downloaded, with Open and Show in folder, Stop while it comes in. */
export function DownloadsPanel({ items, onBack }: { items: DownloadInfo[]; onBack: () => void }) {
  const act = (id: string, what: 'open' | 'show' | 'cancel') => void window.aw.previewDownload(id, what)
  return (
    <div className="dl-menu" role="menu" aria-label="Downloads">
      <div className="dl-head">
        <button className="pm-back-row" onClick={onBack}><OutlineIcon name="back" size={12} />Downloads</button>
        {items.some((x) => x.state !== 'progressing') && <button onClick={() => set(clearFinished(list))}>Clear</button>}
      </div>
      {items.length === 0 && <p className="dl-none">Nothing downloaded yet.</p>}
          {[...items].reverse().map((x) => {
            const pct = percent(x)
            return (
              <div key={x.id} className={`dl-row ${x.state}`}>
                <div className="dl-main">
                  <span className="dl-name" title={x.name}>{x.name}</span>
                  {x.state === 'progressing' && (
                    <span className="dl-sub">
                      <span className="dl-bar"><i style={{ width: `${pct ?? 100}%` }} className={pct === null ? 'unknown' : ''} /></span>
                      {pct === null ? sizeText(x.received) : `${pct}% · ${sizeText(x.received)} of ${sizeText(x.total)}`}
                    </span>
                  )}
                  {x.state === 'done' && <span className="dl-sub ok">{x.canOpen ? 'Saved to Downloads' : 'Saved to Downloads. Can run code: Open is off'}</span>}
                  {x.state === 'failed' && <span className="dl-sub bad">Download failed</span>}
                  {x.state === 'cancelled' && <span className="dl-sub">Stopped</span>}
                </div>
                {x.state === 'progressing' && <button aria-label={`Stop ${x.name}`} title="Stop this download" onClick={() => act(x.id, 'cancel')}><OutlineIcon name="cross" size={12} /></button>}
                {x.state === 'done' && x.canOpen && <button aria-label={`Open ${x.name}`} title="Open" onClick={() => act(x.id, 'open')}><OutlineIcon name="external" size={13} /></button>}
                {x.state === 'done' && <button aria-label={`Show ${x.name} in folder`} title="Show in folder" onClick={() => act(x.id, 'show')}><OutlineIcon name="folder" size={13} /></button>}
              </div>
            )
          })}
    </div>
  )
}
