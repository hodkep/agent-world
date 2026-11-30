// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DownloadInfo } from '../../shared/downloads'
import { resetDownloads } from './Downloads'
import { PreviewMenu } from './PreviewMenu'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let push: (d: DownloadInfo) => void = () => {}
const previewDownload = vi.fn(async () => {})
const d = (id: string, over: Partial<DownloadInfo> = {}): DownloadInfo => ({ id, name: `${id}.xlsx`, state: 'progressing', received: 600, total: 1000, canOpen: true, ...over })

let root: Root | null = null
async function mount() {
  const host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
  await act(async () => root!.render(<PreviewMenu page="http://localhost:3000/" onOpenExternal={() => {}} />))
  return host
}
const send = (x: DownloadInfo) => act(async () => push(x))
const click = (el: Element | null | undefined) => act(async () => void (el as HTMLElement).click())
const row = (host: HTMLElement, name: string) => [...host.querySelectorAll('.dl-row')].find((r) => r.textContent!.includes(name)) as HTMLElement

describe('the Downloads button in the Preview toolbar', () => {
  beforeEach(() => {
    resetDownloads()
    previewDownload.mockClear()
    ;(window as unknown as { aw: unknown }).aw = { onPreviewDownload: (cb: (x: DownloadInfo) => void) => ((push = cb), () => {}), previewDownload, previewSites: async () => ({ current: null, others: [] }) }
  })
  afterEach(() => {
    act(() => root?.unmount())
    document.body.innerHTML = ''
  })

  it('shows no count on the menu button until a page downloads something', async () => {
    const host = await mount()
    expect(host.querySelector('.dl-badge')).toBeNull()
  })

  it('appears with a count and opens its list by itself when a download starts', async () => {
    const host = await mount()
    await send(d('a'))
    expect(host.querySelector('.dl-badge')!.textContent).toContain('1')
    expect(host.querySelector('[aria-label="Downloads"]')).not.toBeNull()
    expect(row(host, 'a.xlsx').textContent).toContain('60%')
  })

  it('shows Open and Show in folder for a finished file, and asks for them by its id only', async () => {
    const host = await mount()
    await send(d('a', { state: 'done', received: 1000 }))
    const r = row(host, 'a.xlsx')
    expect(r.textContent).toContain('Saved to Downloads')
    await click(r.querySelector('button[aria-label="Open a.xlsx"]'))
    await click(r.querySelector('button[aria-label="Show a.xlsx in folder"]'))
    expect(previewDownload.mock.calls).toEqual([['a', 'open'], ['a', 'show']])
  })

  it('offers only Show in folder for a file that can run code', async () => {
    const host = await mount()
    await send(d('s', { name: 'install.sh', state: 'done', canOpen: false }))
    const r = row(host, 'install.sh')
    expect(r.querySelector('button[aria-label="Open install.sh"]')).toBeNull()
    expect(r.querySelector('button[aria-label="Show install.sh in folder"]')).not.toBeNull()
    expect(r.textContent).toContain('Open is off')
  })

  it('stops one under way, says when one failed, and clears what has ended', async () => {
    const host = await mount()
    await send(d('a'))
    await send(d('b', { state: 'failed' }))
    await click(row(host, 'a.xlsx').querySelector('button[aria-label="Stop a.xlsx"]'))
    expect(previewDownload).toHaveBeenCalledWith('a', 'cancel')
    expect(row(host, 'b.xlsx').textContent).toContain('failed')
    await click([...host.querySelectorAll('button')].find((b) => b.textContent === 'Clear'))
    expect(host.querySelectorAll('.dl-row').length).toBe(1)
  })

  it('closes on Escape', async () => {
    const host = await mount()
    await send(d('a'))
    await act(async () => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
    expect(host.querySelector('[aria-label="Downloads"]')).toBeNull()
  })
})
