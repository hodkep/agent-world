import { describe, expect, it } from 'vitest'
import type { ChatItem, SubagentInfo } from '../../shared/chat'
import { PANEL_MIN, clampPanel, liveLine, signature, tabLabel, trimFork } from './subagentView'

const at = 1_000
const tool = (id: string, name: string, input: Record<string, unknown> = {}): ChatItem => ({ kind: 'tool', id, at, toolUseId: `use-${id}`, name, input })
const result = (id: string, text: string): ChatItem => ({ kind: 'tool-result', id: `r-${id}`, at, toolUseId: `use-${id}`, text, isError: false })
const say = (id: string, text: string): ChatItem => ({ kind: 'assistant', id, at, text })
const user = (id: string, text: string): ChatItem => ({ kind: 'user', id, at, text })
const info = (o: Partial<SubagentInfo> = {}): SubagentInfo => ({ agentId: 'af7fd77650e06ccb2', toolUseId: 'tu', type: 'fork', description: 'Show delivery photos to vendor and TB officers', startedAt: 0, updatedAt: 0, done: false, calls: [], result: '', depth: 1, background: true, spawns: [], stopped: false, ...o })

describe('a fork\'s opening', () => {
  it('is shown as the task it was given, not as a call to start a subagent with the fork\'s own instructions after it', () => {
    const items = [tool('a', 'Agent', { description: 'Photos', prompt: 'Build the photo block.' }), result('a', 'Fork started — processing in background'), user('b', '<fork-boilerplate>\nYou are a worker fork.\n</fork-boilerplate>'), say('c', 'Starting.'), tool('d', 'Bash', { command: 'ls' })]
    expect(trimFork(items)).toEqual([{ kind: 'user', id: 'a', at, text: 'Build the photo block.' }, say('c', 'Starting.'), tool('d', 'Bash', { command: 'ls' })])
  })
  it('leaves any other conversation alone, including one that starts with a plain prompt', () => {
    const plain = [user('u', 'Map the auth module'), say('a', 'On it.')]
    expect(trimFork(plain)).toEqual(plain)
    expect(trimFork([])).toEqual([])
  })
  it('keeps a later call to start a subagent of its own', () => {
    const items = [user('u', 'go'), tool('a', 'Agent', { description: 'Helper', prompt: 'x' })]
    expect(trimFork(items)).toEqual(items)
  })
})

describe('what the subagent is doing now', () => {
  it('says it is running a command or reading, from the call that has no answer yet', () => {
    expect(liveLine([tool('a', 'Bash', { command: 'npm test' })], 'working')).toBe('running a command')
    expect(liveLine([tool('a', 'Read', { file_path: '/r/a.ts' })], 'working')).toBe('reading')
    expect(liveLine([tool('a', 'Edit', { file_path: '/r/a.ts' })], 'working')).toBe('writing code')
  })
  it('says thinking when every call has been answered, and nothing once it is over', () => {
    expect(liveLine([tool('a', 'Bash'), result('a', 'ok')], 'working')).toBe('thinking')
    expect(liveLine([tool('a', 'Bash')], 'done')).toBeNull()
    expect(liveLine([tool('a', 'Bash')], 'stopped')).toBeNull()
  })
})

describe('telling a changed conversation from the same one', () => {
  it('differs when a line is added, and is the same when nothing changed', () => {
    const a = [say('1', 'x')]
    expect(signature(a)).toBe(signature([say('1', 'x')]))
    expect(signature([...a, say('2', 'y')])).not.toBe(signature(a))
    expect(signature([])).toBe('0:')
  })
})

describe('the name on a subagent\'s tab', () => {
  it('is its task, cut to fit', () => {
    expect(tabLabel(info())).toBe('Show delivery photos to ve…')
    expect(tabLabel(info({ description: 'Short' }))).toBe('Short')
    expect(tabLabel(info({ description: '' }))).toBe('fork')
  })
})

describe('how wide the subagent panel may be dragged', () => {
  it('keeps to the least that reads well, and leaves a strip of the office and the least the chat needs', () => {
    expect(clampPanel(100, 1600, 520)).toBe(PANEL_MIN)
    expect(clampPanel(500, 1600, 520)).toBe(500)
    // 1600 wide, 160 left for the office, the chat giving up room down to 360: the panel may take 1080.
    expect(clampPanel(2000, 1600, 520)).toBe(1080)
  })
  it('leaves a chat narrower than the least it needs all of its width', () => {
    expect(clampPanel(2000, 1600, 300)).toBe(1140)
  })
  it('lets a panel grow when the chat is wide, by taking from the chat, instead of sticking at the least', () => {
    // 1230 wide with the chat at 800: the old limit was 270, under the least, so no drag could widen it.
    expect(clampPanel(700, 1230, 800)).toBe(700)
    expect(clampPanel(2000, 1230, 800)).toBe(710)
  })
  it('never goes below the least even where there is no room', () => {
    expect(clampPanel(700, 800, 520)).toBe(PANEL_MIN)
  })
})
