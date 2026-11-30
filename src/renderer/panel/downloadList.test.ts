import { describe, expect, it } from 'vitest'
import type { DownloadInfo } from '../../shared/downloads'
import { clearFinished, percent, sizeText, withDownload } from './downloadList'

const d = (id: string, over: Partial<DownloadInfo> = {}): DownloadInfo => ({ id, name: `${id}.csv`, state: 'progressing', received: 0, total: 100, canOpen: true, ...over })

describe('the list of downloads in the toolbar', () => {
  it('keeps a download where it first appeared and updates it in place', () => {
    let l = withDownload([], d('a'))
    l = withDownload(l, d('b'))
    l = withDownload(l, d('a', { state: 'done', received: 100 }))
    expect(l.map((x) => x.id)).toEqual(['a', 'b'])
    expect(l[0]).toMatchObject({ state: 'done' })
  })
  it('clears what has ended and keeps what is still coming in', () => {
    const l = [d('a', { state: 'done' }), d('b'), d('c', { state: 'failed' }), d('e', { state: 'cancelled' })]
    expect(clearFinished(l).map((x) => x.id)).toEqual(['b'])
  })
  it('says how far along it is, or nothing when the page did not say how big the file is', () => {
    expect(percent(d('a', { received: 25 }))).toBe(25)
    expect(percent(d('a', { received: 500, total: 100 }))).toBe(100)
    expect(percent(d('a', { received: 25, total: 0 }))).toBeNull()
  })
  it('writes sizes short', () => {
    expect(sizeText(512)).toBe('512 B')
    expect(sizeText(1536)).toBe('1.5 KB')
    expect(sizeText(2.5 * 1024 * 1024)).toBe('2.5 MB')
  })
})
