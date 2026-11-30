// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DownloadInfo } from '../../shared/downloads'
import { resetDownloads } from './Downloads'
import { PreviewMenu } from './PreviewMenu'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const listeners = new Set<(d: DownloadInfo) => void>()
const push = (d: DownloadInfo) => listeners.forEach((cb) => cb(d))
let cookies = 3
const openExternal = vi.fn()
let root: Root | null = null
async function mount() {
  const host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
  await act(async () => root!.render(<PreviewMenu page="https://github.com/x" onOpenExternal={openExternal} />))
  await act(async () => void (await Promise.resolve()))
  return host
}
const click = (el: Element | null | undefined) => act(async () => void (el as HTMLElement).click())
const button = (host: HTMLElement) => host.querySelector('button[aria-haspopup="menu"]') as HTMLElement
const item = (host: HTMLElement, name: string) => [...host.querySelectorAll('[role="menuitem"]')].find((b) => b.textContent!.includes(name))

describe('the Preview menu', () => {
  beforeEach(() => {
    resetDownloads()
    cookies = 3
    openExternal.mockClear()
    ;(window as unknown as { aw: unknown }).aw = {
      onPreviewDownload: (cb: (x: DownloadInfo) => void) => (listeners.add(cb), () => void listeners.delete(cb)),
      previewDownload: vi.fn(),
      previewSites: async () => ({ current: { host: 'github.com', cookies }, others: [] }),
    }
  })
  afterEach(() => {
    act(() => root?.unmount())
    document.body.innerHTML = ''
  })

  it('is one button, closed, with nothing else in the toolbar', async () => {
    const host = await mount()
    expect(host.querySelectorAll('button')).toHaveLength(1)
    expect(button(host).getAttribute('aria-expanded')).toBe('false')
  })

  it('lists Site data, Downloads and Open in your browser, with what each holds', async () => {
    const host = await mount()
    await click(button(host))
    expect(item(host, 'Site data')!.textContent).toContain('3 cookies here')
    expect(item(host, 'Downloads')!.textContent).toContain('none yet')
    expect(item(host, 'Open in your browser')).toBeDefined()
  })

  it('opens the page in the browser and closes', async () => {
    const host = await mount()
    await click(button(host))
    await click(item(host, 'Open in your browser'))
    expect(openExternal).toHaveBeenCalledTimes(1)
    expect(host.querySelector('[role="menu"]')).toBeNull()
  })

  it('opens a panel from a row, and the back row returns to the menu', async () => {
    const host = await mount()
    await click(button(host))
    await click(item(host, 'Site data'))
    expect(host.querySelector('[role="dialog"][aria-label="Site data"]')).not.toBeNull()
    await click(host.querySelector('.pm-back-row'))
    expect(host.querySelector('[aria-label="Preview menu"]')).not.toBeNull()
    await click(item(host, 'Downloads'))
    expect(host.textContent).toContain('Nothing downloaded yet')
    await click(host.querySelector('.pm-back-row'))
    expect(host.querySelector('[aria-label="Preview menu"]')).not.toBeNull()
  })

  it('opens by itself on the Downloads list when a download starts, and the button counts it', async () => {
    const host = await mount()
    await act(async () => push({ id: 'a', name: 'a.xlsx', state: 'progressing', received: 1, total: 10, canOpen: true }))
    expect(host.querySelector('[aria-label="Downloads"]')).not.toBeNull()
    expect(button(host).textContent).toContain('1')
    expect(button(host).getAttribute('aria-label')).toContain('1 download')
  })

  it('closes on Escape and on a click outside', async () => {
    const host = await mount()
    await click(button(host))
    await act(async () => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
    expect(host.querySelector('[role="menu"]')).toBeNull()
    await click(button(host))
    await act(async () => void document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })))
    expect(host.querySelector('[role="menu"]')).toBeNull()
  })

  it('opens the menu of every Preview pane on a new download, so the pane on show is the one that answers', async () => {
    const hosts = [document.body.appendChild(document.createElement('div')), document.body.appendChild(document.createElement('div'))]
    const roots = hosts.map((h) => createRoot(h))
    await act(async () => roots.forEach((r) => r.render(<PreviewMenu page="https://a.dev/" onOpenExternal={openExternal} />)))
    await act(async () => push({ id: 'a', name: 'a.xlsx', state: 'progressing', received: 1, total: 10, canOpen: true }))
    for (const h of hosts) expect(h.querySelector('[aria-label="Downloads"]')).not.toBeNull()
    act(() => roots.forEach((r) => r.unmount()))
  })
})
