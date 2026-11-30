import { useEffect, useRef, useState } from 'react'
import { DownloadsPanel, useDownloads } from './Downloads'
import { OutlineIcon } from './IconButton'
import { SiteDataPanel, useSites } from './SiteData'

type View = 'menu' | 'sites' | 'downloads'

/**
 * The Preview toolbar's one menu button: Site data, Downloads and Open in your browser, so the toolbar keeps its room for the address.
 * Site data and Downloads open as panels in the same popover, with a way back; a new download opens the menu on its list by itself.
 */
export function PreviewMenu({ page, loading = false, onOpenExternal }: { page: string; loading?: boolean; onOpenExternal: () => void }) {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View>('menu')
  const wrap = useRef<HTMLSpanElement>(null)
  const { sites, load } = useSites(page, loading, open)
  const items = useDownloads(() => (setOpen(true), setView('downloads')))
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), setOpen(false))
    window.addEventListener('mousedown', away)
    window.addEventListener('keydown', esc, true)
    return () => (window.removeEventListener('mousedown', away), window.removeEventListener('keydown', esc, true))
  }, [open])
  const cookies = sites.current?.cookies ?? 0
  const busy = items.filter((x) => x.state === 'progressing').length
  const toggle = () => (setView('menu'), setOpen((o) => !o))
  const label = items.length ? `Menu: ${items.length} download${items.length === 1 ? '' : 's'}${busy ? `, ${busy} coming in` : ''}` : 'Menu'
  return (
    <span className="preview-dev pm" ref={wrap}>
      <button className={`pm-btn${cookies > 0 ? ' has-data' : ''}`} aria-haspopup="menu" aria-expanded={open} aria-label={label} title="Menu: site data, downloads, open in your browser" onClick={toggle}>
        <OutlineIcon name="menu" />
        {items.length > 0 && <span className={`dl-badge ${busy ? 'busy' : ''}`}>{items.length}</span>}
        {items.length === 0 && cookies > 0 && <i className="sd-dot" aria-hidden="true" />}
      </button>
      {open && view === 'menu' && (
        <div className="pm-menu" role="menu" aria-label="Preview menu">
          <button role="menuitem" onClick={() => setView('sites')}>
            <OutlineIcon name="data" />
            <span>Site data</span>
            <small>{cookies > 0 ? `${cookies} cookie${cookies === 1 ? '' : 's'} here` : 'none here'}</small>
          </button>
          <button role="menuitem" onClick={() => setView('downloads')}>
            <OutlineIcon name="download" />
            <span>Downloads</span>
            <small>{items.length ? (busy ? `${busy} coming in` : String(items.length)) : 'none yet'}</small>
          </button>
          <button role="menuitem" onClick={() => (setOpen(false), onOpenExternal())}>
            <OutlineIcon name="external" />
            <span>Open in your browser</span>
          </button>
        </div>
      )}
      {open && view === 'sites' && <SiteDataPanel sites={sites} reload={load} onBack={() => setView('menu')} />}
      {open && view === 'downloads' && <DownloadsPanel items={items} onBack={() => setView('menu')} />}
    </span>
  )
}
