import { appendFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ChatItem } from '../../../shared/chat'
import type { AgentRecord } from '../../../shared/types'
import { transcriptPath } from './chat'
import { claudeTranscript } from './transcript'

const user = (uuid: string, text: string) => JSON.stringify({ uuid, type: 'user', timestamp: '2026-01-01T00:00:00Z', message: { role: 'user', content: text } }) + '\n'
const texts = (items: ChatItem[]) => items.map((i) => i.kind === 'user' && i.text)

let dir: string
let file: string
let agent: AgentRecord
beforeEach(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), 'aw-transcript-')))
  process.env.AW_CLAUDE_PROJECTS = join(dir, 'projects')
  agent = { id: 'a1', cwd: dir, sessionId: 's1' } as AgentRecord
  file = transcriptPath(join(dir, 'projects'), dir, 's1')
  mkdirSync(dirname(file), { recursive: true })
})
afterEach(() => {
  delete process.env.AW_CLAUDE_PROJECTS
  rmSync(dir, { recursive: true, force: true })
})

describe('reading an agent’s whole conversation', () => {
  it('reads it without holding up the app, then only what was added, and the plain read agrees', async () => {
    writeFileSync(file, user('a', 'one'))
    expect(texts(await claudeTranscript.readAllSoon!(agent))).toEqual(['one'])
    appendFileSync(file, user('b', 'two'))
    expect(texts(await claudeTranscript.readAllSoon!(agent))).toEqual(['one', 'two'])
    expect(texts(claudeTranscript.readAll(agent))).toEqual(['one', 'two'])
    appendFileSync(file, user('c', 'three'))
    expect(texts(claudeTranscript.readAll(agent))).toEqual(['one', 'two', 'three'])
  })

  it('is empty for an agent with no conversation yet', async () => {
    expect(await claudeTranscript.readAllSoon!({ ...agent, sessionId: 'none' })).toEqual([])
    expect(claudeTranscript.readAll({ ...agent, sessionId: 'none' })).toEqual([])
  })
})
