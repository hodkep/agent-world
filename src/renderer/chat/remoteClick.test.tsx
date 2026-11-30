// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { ChatMenu } from './ChatMenu'
import { RemoteHead } from './RemoteControl'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }

describe('Remote control in the conversation menu', () => {
  afterEach(() => void (document.body.innerHTML = ''))
  it('opens one confirm, not two, when the agent also has its head', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    await act(async () => createRoot(host).render(<><RemoteHead agentId="a1" agentName="Ann" working={false} remote={{ state: 'off' }} /><ChatMenu agentId="a1" agentName="Ann" working={false} remote={{ state: 'off' }} markdown={() => ''} onSearch={() => {}} /></>))
    await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Conversation tools"]')!.click())
    await act(async () => [...host.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((r) => r.textContent!.startsWith('Remote control'))!.click())
    expect(document.querySelectorAll('dialog').length).toBe(1)
  })
  it('opens it without any head, wherever the chat is shown', async () => {
    const host = document.body.appendChild(document.createElement('div'))
    await act(async () => createRoot(host).render(<ChatMenu agentId="a1" agentName="Ann" working={false} remote={{ state: 'off' }} markdown={() => ''} onSearch={() => {}} />))
    await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Conversation tools"]')!.click())
    await act(async () => [...host.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((r) => r.textContent!.startsWith('Remote control'))!.click())
    expect(document.querySelector('dialog')?.getAttribute('aria-label')).toBe('Turn on remote control for Ann?')
  })
})
