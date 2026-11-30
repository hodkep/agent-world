import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { readdir, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import type { ChatItem } from '../../../shared/chat'
import type { AgentRecord } from '../../../shared/types'
import type { TranscriptSource } from '../ports'
import { newestSession, transcriptPath } from './chat'
import { TranscriptTail } from './chatTail'
import { dropPromptSnapshots } from './promptSnapshot'
import { listSessions, projectSlug } from './history'
import { listSubagents, readSubagentConversation } from './subagents'

const projectsDir = (a?: AgentRecord) => process.env.AW_CLAUDE_PROJECTS ?? join(a?.configDir ?? join(homedir(), '.claude'), 'projects')

// Claude names the project folder after the real path of its working directory (symlinks resolved).
function file(a: AgentRecord) {
  let real = a.cwd
  try {
    real = realpathSync(a.cwd)
  } catch {
    /* the folder is gone; the transcript will not appear */
  }
  return transcriptPath(projectsDir(a), real, a.sessionId)
}

// One reader per conversation file, kept: after the first read only what was added is read, however long the conversation is.
const read = new Map<string, { tail: TranscriptTail; items: ChatItem[] }>()
function whole(a: AgentRecord) {
  const f = file(a)
  let r = read.get(f)
  if (!r) {
    const made = { tail: new TranscriptTail(f, (got, replace) => (made.items = replace ? got : [...made.items, ...got])), items: [] as ChatItem[] }
    read.set(f, (r = made))
  }
  return r
}

export const claudeTranscript: TranscriptSource = {
  exists: (a) => existsSync(file(a)),
  follow: (a, onItems) => new TranscriptTail(file(a), onItems),
  readAll(a) {
    const r = whole(a)
    r.tail.poll()
    return r.items
  },
  async readAllSoon(a) {
    const r = whole(a)
    await r.tail.readWhole()
    return r.items
  },
  subagents: (a) => listSubagents(file(a).replace(/\.jsonl$/, '')),
  subagentConversation: (a, id) => readSubagentConversation(file(a).replace(/\.jsonl$/, ''), id),
  async history(folder, worktreeRoot) {
    const dir = projectsDir()
    let all: string[] = []
    try {
      all = await readdir(dir)
    } catch {
      /* no Claude history yet */
    }
    const prefix = projectSlug(worktreeRoot) + '-'
    return listSessions(dir, [projectSlug(await realpath(folder)), ...all.filter((d) => d.startsWith(prefix))])
  },
  forkedSession: (a, sinceMs) => newestSession(dirname(file(a)), a.sessionId, sinceMs),
  forgetInstructions: (a) => void dropPromptSnapshots(file(a))
}
