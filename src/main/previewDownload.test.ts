import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'
import type { DownloadInfo } from '../shared/downloads'
import { createDownloads } from './previewDownload'

class Item extends EventEmitter {
  saved = ''
  cancelled = false
  received = 0
  constructor(private name: string, private size = 1000) { super() }
  getFilename() { return this.name }
  setSavePath(p: string) { this.saved = p }
  getReceivedBytes() { return this.received }
  getTotalBytes() { return this.size }
  cancel() { this.cancelled = true; this.emit('done', {}, 'cancelled') }
}

function setup(taken: string[] = []) {
  const sent: DownloadInfo[] = []
  const host = { send: (_c: string, i: DownloadInfo) => void sent.push(i), isDestroyed: () => false }
  const open = vi.fn(async () => '')
  const show = vi.fn()
  let n = 0
  const d = createDownloads({ dir: () => '/dl', exists: (p) => taken.includes(p), open, show, newId: () => `d${++n}` })
  return { d, host, sent, open, show }
}

describe('a download in Preview', () => {
  it('is saved in the Downloads folder under a safe name, and starts as progressing', () => {
    const { d, host, sent } = setup()
    const item = new Item('../../x/report.xlsx')
    d.take(item as never, host)
    expect(item.saved).toBe('/dl/report.xlsx')
    expect(sent.at(-1)).toMatchObject({ id: 'd1', name: 'report.xlsx', state: 'progressing', received: 0, total: 1000, canOpen: true })
  })
  it('never replaces a file, nor another download still coming in under the same name', () => {
    const { d, host } = setup(['/dl/report.xlsx'])
    const a = new Item('report.xlsx')
    const b = new Item('report.xlsx')
    d.take(a as never, host)
    d.take(b as never, host)
    expect(a.saved).toBe('/dl/report (1).xlsx')
    expect(b.saved).toBe('/dl/report (2).xlsx')
  })
  it('reports progress, then done', () => {
    const { d, host, sent } = setup()
    const item = new Item('a.csv')
    d.take(item as never, host)
    item.received = 400
    item.emit('updated', {}, 'progressing')
    expect(sent.at(-1)).toMatchObject({ state: 'progressing', received: 400 })
    item.received = 1000
    item.emit('done', {}, 'completed')
    expect(sent.at(-1)).toMatchObject({ state: 'done', received: 1000 })
  })
  it('says when it failed or was cancelled', () => {
    const { d, host, sent } = setup()
    const a = new Item('a.csv')
    d.take(a as never, host)
    a.emit('done', {}, 'interrupted')
    expect(sent.at(-1)).toMatchObject({ id: 'd1', state: 'failed' })
    const b = new Item('b.csv')
    d.take(b as never, host)
    d.act('d2', 'cancel')
    expect(b.cancelled).toBe(true)
    expect(sent.at(-1)).toMatchObject({ id: 'd2', state: 'cancelled' })
  })
  it('opens and shows only a finished file, by its id', () => {
    const { d, host, open, show } = setup()
    const item = new Item('a.csv')
    d.take(item as never, host)
    d.act('d1', 'open')
    d.act('d1', 'show')
    expect(open).not.toHaveBeenCalled()
    expect(show).not.toHaveBeenCalled()
    item.emit('done', {}, 'completed')
    d.act('d1', 'open')
    d.act('d1', 'show')
    expect(open).toHaveBeenCalledWith('/dl/a.csv')
    expect(show).toHaveBeenCalledWith('/dl/a.csv')
  })
  it('shows a file that can run code in its folder, and never opens it', () => {
    const { d, host, sent, open, show } = setup()
    const item = new Item('install.sh')
    d.take(item as never, host)
    item.emit('done', {}, 'completed')
    expect(sent.at(-1)).toMatchObject({ canOpen: false, state: 'done' })
    d.act('d1', 'open')
    d.act('d1', 'show')
    expect(open).not.toHaveBeenCalled()
    expect(show).toHaveBeenCalledWith('/dl/install.sh')
  })
  it('ignores an id it does not know, and sends nothing to a closed window', () => {
    const { d, open } = setup()
    d.act('nope', 'open')
    expect(open).not.toHaveBeenCalled()
    const gone = { send: vi.fn(), isDestroyed: () => true }
    d.take(new Item('a.csv') as never, gone)
    expect(gone.send).not.toHaveBeenCalled()
  })
  it('refuses a flood: past ten still coming in, the next is stopped before it is saved', () => {
    const { d, host } = setup()
    for (let i = 0; i < 10; i++) d.take(new Item(`f${i}.txt`) as never, host)
    const extra = new Item('more.txt')
    d.take(extra as never, host)
    expect(extra.cancelled).toBe(true)
    expect(extra.saved).toBe('')
  })
  it('takes new ones again once others have ended', () => {
    const { d, host } = setup()
    const items = Array.from({ length: 10 }, (_, i) => new Item(`f${i}.txt`))
    items.forEach((i) => d.take(i as never, host))
    items[0]!.emit('done', {}, 'completed')
    const next = new Item('next.txt')
    d.take(next as never, host)
    expect(next.cancelled).toBe(false)
    expect(next.saved).toBe('/dl/next.txt')
  })
  it('still shows a finished file in its folder after the item itself is let go', () => {
    const { d, host, show } = setup()
    const a = new Item('a.txt')
    d.take(a as never, host)
    a.emit('done', {}, 'completed')
    d.act('d1', 'show')
    expect(show).toHaveBeenCalledWith('/dl/a.txt')
  })
})

