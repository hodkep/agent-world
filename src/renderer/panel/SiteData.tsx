import { useCallback, useEffect, useState } from 'react'
import type { PreviewSites } from '../../shared/api'
import { OutlineIcon } from './IconButton'
import { hostOf } from './previewSites'

const NONE: PreviewSites = { current: null, others: [] }
const cookies = (n: number) => (n === 0 ? 'No cookies' : `${n} cookie${n === 1 ? '' : 's'}`)

/** What the Preview's session keeps for the page being shown and for every other site; looked at again when the menu opens and when the page has loaded. */
export function useSites(page: string, loading: boolean, open: boolean) {
  const host = hostOf(page)
  const [sites, setSites] = useState(NONE)
  const load = useCallback(() => window.aw.previewSites(host || undefined).then(setSites, () => undefined), [host])
  useEffect(() => void load(), [load, open, loading])
  return { sites, load }
}

/**
 * The Site data panel of the Preview menu: the page's site first, then every other site, with a Clear for each and one for all.
 * The session is the same for every agent and every project, and it is kept between runs, so this is where a login is taken back.
 */
export function SiteDataPanel({ sites, reload, onBack }: { sites: PreviewSites; reload: () => unknown; onBack: () => void }) {
  const [asking, setAsking] = useState(false)
  const [cleared, setCleared] = useState<'yes' | 'failed' | null>(null)
  const done = (clear: Promise<void>) => void clear.then(() => (setCleared('yes'), setAsking(false), reload()), () => setCleared('failed'))
  const { current, others } = sites
  const any = (current?.cookies ?? 0) > 0 || others.length > 0
  return (
    <div className="sd-menu" role="dialog" aria-label="Site data">
      <button className="pm-back-row" onClick={onBack}><OutlineIcon name="back" size={12} />Site data</button>
          {current && (
            <div className="sd-here">
              <b>{current.host}</b>
              <button onClick={() => done(window.aw.clearPreviewSite(current.host))}>Clear</button>
              <small>{current.cookies > 0 ? `${cookies(current.cookies)} · and its local storage` : `${cookies(0)} · clearing also removes local storage`}</small>
            </div>
          )}
          {others.length > 0 && <h5>Other sites</h5>}
          {others.map((s) => (
            <div key={s.host} className="sd-row">
              <span>{s.host}</span>
              <small>{s.cookies}</small>
              <button onClick={() => done(window.aw.clearPreviewSite(s.host))}>Clear</button>
            </div>
          ))}
          {!current && !any && <p className="sd-none">No cookies stored.</p>}
          {cleared && <p className="sd-note" role="status">{cleared === 'yes' ? 'Cleared. Pages that are open keep showing until they are reloaded.' : 'Could not clear that site. Nothing was changed.'}</p>}
          {asking ? (
            <div className="sd-ask" role="alert">
              <span>
                <b>Clear all site data?</b> Every agent is logged out of every site.
              </span>
              <button className="danger" onClick={() => done(window.aw.clearPreviewSites())}>Clear all</button>
              <button onClick={() => setAsking(false)}>Keep</button>
            </div>
          ) : (
            any && (
              <div className="sd-foot">
                <span>Shared by every agent</span>
                <button onClick={() => setAsking(true)}>Clear all…</button>
              </div>
            )
          )}
    </div>
  )
}
