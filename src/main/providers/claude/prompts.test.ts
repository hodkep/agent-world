import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { addDirPrompt, answerAddDir, answerMenu, answerTrust, anyMenu, inputReady, looksWorking, planMenu, trustPrompt } from './prompts'

// Screen text as Claude Code 2.1 renders it, with ANSI colour codes like the real PTY stream.
const screen = (cursorOnYes: boolean) =>
  [
    '\x1b[1m Accessing workspace:\x1b[22m',
    ' /Users/me/.agent-world/worktrees/shop-api-1234/ada',
    ' Quick safety check: Is this a project you created or one you trust?',
    ` ${cursorOnYes ? '  ' : '\x1b[36m❯\x1b[39m '}No, exit`,
    ` ${cursorOnYes ? '\x1b[36m❯\x1b[39m ' : '  '}Yes, I trust this folder`,
    ' Enter to confirm · Esc to cancel'
  ].join('\r\n')

describe('workspace trust prompt', () => {
  it('detects the prompt and which option is highlighted', () => {
    expect(trustPrompt(screen(false))).toEqual({ path: '/Users/me/.agent-world/worktrees/shop-api-1234/ada', highlighted: 'no' })
    expect(trustPrompt(screen(true))?.highlighted).toBe('yes')
  })

  it('ignores screens without the prompt', () => {
    expect(trustPrompt('hello\r\n> ')).toBeNull()
  })

  // Claude Code 2.1.312 draws it under a rule, wraps a long path over two lines, and adds lines about what it may do and a Security guide link.
  it('detects the prompt as Claude Code 2.1.312 draws it, with the wrapped path joined', () => {
    const real = readFileSync(join(__dirname, 'fixtures', 'trust-2026-10.txt'), 'utf8')
    expect(trustPrompt(real)).toEqual({ path: '/Users/me/.agent-world/worktrees/shop-api-1234/ada', highlighted: 'no' })
    expect(inputReady(real)).toBe(false)
  })


})

describe('prompts as Claude Code 2.1.355 draws them', () => {
  const fixture = (n: string) => readFileSync(join(__dirname, 'fixtures', n), 'utf8')

  it('detects the folder-trust prompt, which lost its numbers and safety text', () => {
    expect(trustPrompt(fixture('trust-355.txt'))).toEqual({ path: '/Users/me/shop-api', highlighted: 'no' })
    expect(inputReady(fixture('trust-355.txt'))).toBe(false)
  })

  it('detects the added-folder prompt, whose hint is now lowercase', () => {
    expect(addDirPrompt(fixture('adddir-355.txt'))).toEqual({ path: '/Users/me/shared-notes', highlighted: 'no' })
  })
})

describe('answering the trust prompt reliably', () => {
  const fakeTerminal = (dropFirst: number) => {
    let dropped = 0
    let highlighted: 'yes' | 'no' = 'no'
    let answered = false
    const writes: string[] = []
    return {
      writes,
      screen: () => (answered ? 'Welcome back! Tips for getting started' : screen(highlighted === 'yes')),
      write: (keys: string) => {
        writes.push(keys)
        if (dropped < dropFirst) return void dropped++
        if (keys === '\x1b[B') highlighted = 'yes'
        else if (keys === '\x1b[A') highlighted = 'no'
        else if (keys === '\r') answered = true
      }
    }
  }
  const sleep = async () => {}

  it('moves the cursor, pauses, then confirms', async () => {
    const t = fakeTerminal(0)
    expect(await answerTrust({ screen: t.screen, write: t.write, sleep }, true)).toBe(true)
    expect(t.writes).toEqual(['\x1b[B', '\r'])
  })

  it('tries again when the keys were swallowed before Claude was listening', async () => {
    const t = fakeTerminal(2)
    expect(await answerTrust({ screen: t.screen, write: t.write, sleep }, true)).toBe(true)
    expect(t.writes.length).toBeGreaterThan(2)
  })

  it('gives up after a few attempts rather than typing forever', async () => {
    const t = fakeTerminal(99)
    expect(await answerTrust({ screen: t.screen, write: t.write, sleep }, true)).toBe(false)
    expect(t.writes.length).toBeLessThanOrEqual(6)
  })
})

// Rendered text of Claude Code 2.1.284's plan approval menu, copied from the in-app terminal.
const PLAN_MENU = readFileSync(join(__dirname, 'fixtures', 'plan-menu.txt'), 'utf8')

describe('plan approval menu', () => {
  it('is detected with its highlighted option', () => {
    expect(planMenu(PLAN_MENU)).toEqual({ highlighted: 0 })
    expect(planMenu(PLAN_MENU.replace('❯ 1. Yes, auto-accept', '  1. Yes, auto-accept').replace('  2. Yes, manually', '❯ 2. Yes, manually'))).toEqual({ highlighted: 1 })
  })

  it('is not confused with the trust menu or a normal screen', () => {
    expect(planMenu(screen(false))).toBeNull()
    expect(planMenu('❯ Try "fix lint errors"')).toBeNull()
  })

  it('answers by moving one option at a time and confirming only on the right one', async () => {
    let at = 0
    const writes: string[] = []
    let answered = false
    const labels = ['1. Yes, auto-accept', '2. Yes, manually', '3. Tell Claude']
    const render = () => (answered ? 'done' : PLAN_MENU.replace('❯ 1. Yes, auto-accept', '  1. Yes, auto-accept').replace(`  ${labels[at]}`, `❯ ${labels[at]}`))
    const io = {
      screen: render,
      write: (k: string) => {
        writes.push(k)
        if (k === '\x1b[B') at = Math.min(2, at + 1)
        else if (k === '\x1b[A') at = Math.max(0, at - 1)
        else if (k === '\r') answered = true
      },
      sleep: async () => {}
    }
    expect(await answerMenu(io, planMenu, 2)).toBe(true)
    expect(writes).toEqual(['\x1b[B', '\x1b[B', '\r'])
  })
})

describe('answering one menu when another follows it', () => {
  it('stops once the question has changed, and never presses a key on the next one', async () => {
    const writes: string[] = []
    let screen = 'theme'
    const io = { screen: () => screen, write: (k: string) => { writes.push(k); if (k === '\r') screen = 'login' }, sleep: async () => {} }
    const detect = (s: string) => (s === 'theme' ? { highlighted: 0, key: 'theme' } : s === 'login' ? { highlighted: 0, key: 'login' } : null)
    expect(await answerMenu(io, detect, 0)).toBe(true)
    expect(writes).toEqual(['\r'])
  })
})

describe('any open menu', () => {
  it('is a numbered option under the cursor: plan, trust and permission prompts alike', () => {
    expect(anyMenu(PLAN_MENU)).toBe(true)
    expect(anyMenu(' Do you want to proceed?\n ❯ 1. Yes\n   2. No, and tell Claude what to do differently')).toBe(true)
    expect(anyMenu(screen(false))).toBe(true)
  })

  it('is not the input box', () => {
    expect(anyMenu('──────\n❯ Try "fix lint"\n──────')).toBe(false)
    expect(anyMenu('──────\n❯ 1 thing to do\n──────')).toBe(false)
  })
})

describe('is Claude visibly working?', () => {
  const idle = '❯ \n───────\n  Agent World · Haiku 4.5\n  ⏵⏵ accept edits on (shift+tab to cycle)\n'
  it('sees the spinner line, with or without the tokens and the hooks note', () => {
    expect(looksWorking(`⏺ Bash(sleep 5)\n✽ Thundering… (3s · ↓ 120 tokens)\n${idle}`)).toBe(true)
    expect(looksWorking(`· Doing… (1s · thinking)\n${idle}`)).toBe(true)
    expect(looksWorking(`✻ Churning… (running PreToolUse hooks… 0/4 · 4s · ↓ 113 tokens)\n${idle}`)).toBe(true)
    expect(looksWorking(`Working (esc to interrupt)\n${idle}`)).toBe(true)
    // Past a minute the spinner counts in minutes and seconds: still working, or the chat shows an agent in a long command as idle.
    expect(looksWorking(`* Envisioning… (8m 6s · ↓ 1.2k tokens)\n${idle}`)).toBe(true)
    expect(looksWorking(`· Doing… (1h 2m 3s · thinking)\n${idle}`)).toBe(true)
  })

  it('sees the spinner line of a turn that has just begun, which has no time on it yet', () => {
    // Measured on Claude 2.1.318: for the first second or two the line is only a glyph, a word and an ellipsis.
    for (const glyph of ['·', '✢', '✶', '✽', '✻', '*']) expect(looksWorking(`❯ hello\n${glyph} Composing…\n${idle}`), glyph).toBe(true)
    expect(looksWorking(`  ✽ Zigzagging…\n${idle}`)).toBe(true)
  })

  it('does not take a sentence of the reply that ends in an ellipsis for a spinner', () => {
    expect(looksWorking(`⏺ Let me check the logs…\n${idle}`)).toBe(false)
    expect(looksWorking(`● Waiting for the build…\n${idle}`)).toBe(false)
    expect(looksWorking(`Loading… and then some more\n${idle}`)).toBe(false)
  })

  it('is false for an idle screen, even one that has just finished a turn', () => {
    expect(looksWorking(idle)).toBe(false)
    expect(looksWorking(`⏺ Done.\n✻ Crunched for 7s · done 2:47 PM\n${idle}`)).toBe(false)
  })
})

describe('the input box with text in it', () => {
  it('counts as ready even when Claude separates the prompt sign with a no-break space', () => {
    expect(inputReady('───────\n❯\u00a0Reply with just: alpha\n───────\n  ⏸ manual mode on\n')).toBe(true)
    expect(inputReady('───────\n❯ Reply with just: alpha\n───────\n')).toBe(true)
  })
})

describe('a forged input box above a live menu', () => {
  const rule = '─'.repeat(40)
  it('does not hide the menu: typing into it would answer it', () => {
    const forged = ['  ● output', rule, '❯ ', rule, '  Do you want to proceed?', '  ❯ 1. Yes', '    2. No', '  Esc to cancel'].join('\n')
    expect(anyMenu(forged)).toBe(true)
  })
})

// Claude Code 2.1.326 asks this for each folder the app passes with --add-dir that it has not worked in.
const addDir = (path: string, cursorOnYes = false, foot = ' Enter to confirm · Esc to cancel') =>
  [
    '\x1b[1m Adding a new directory:\x1b[22m',
    ` ${path}`,
    " This session hasn't worked here before. Is this a directory you created or one you trust?",
    ' Security guide',
    ` ${cursorOnYes ? '  ' : '\x1b[36m❯\x1b[39m '}No, exit`,
    ` ${cursorOnYes ? '\x1b[36m❯\x1b[39m ' : '  '}Yes, add it`,
    foot
  ].join('\r\n')

describe('add-directory prompt', () => {
  it('reads the folder and which option is highlighted', () => {
    expect(addDirPrompt(addDir('/Users/me/.agent-world/library'))).toEqual({ path: '/Users/me/.agent-world/library', highlighted: 'no' })
    expect(addDirPrompt(addDir('/Users/me/.agent-world/attachments', true))?.highlighted).toBe('yes')
  })

  // The same question while "No, exit" is highlighted can end with a different hint line.
  it('reads the variant whose hint says how to reach Yes', () => {
    const s = addDir('/Users/me/.agent-world/attachments', false, ' Esc to exit · To add it, press ↓ to Yes, then Enter')
    expect(addDirPrompt(s)).toEqual({ path: '/Users/me/.agent-world/attachments', highlighted: 'no' })
    expect(anyMenu(s)).toBe(true)
    expect(inputReady(`─────────\r\n${s}`)).toBe(false)
  })

  it('joins a path that wraps over two lines', () => {
    const wrapped = addDir('/Users/me/.agent-world/library/run/\r\n ada-1234')
    expect(addDirPrompt(wrapped)?.path).toBe('/Users/me/.agent-world/library/run/ada-1234')
  })

  it('is not the workspace trust menu, and the trust menu is not this', () => {
    expect(addDirPrompt(screen(false))).toBeNull()
    expect(trustPrompt(addDir('/Users/me/.agent-world/library'))).toBeNull()
    expect(addDirPrompt('hello\r\n> ')).toBeNull()
  })

  it('ignores the same words in the conversation above the input box', () => {
    const talk = `${addDir('/x')}\r\n\r\n─────────────\r\n❯ \r\n─────────────`
    expect(addDirPrompt(talk)).toBeNull()
  })

  it('answers Yes by moving the cursor first, never pressing Enter on "No, exit"', async () => {
    let on: 'yes' | 'no' = 'no'
    let open = true
    const keys: string[] = []
    const io = {
      screen: () => (open ? addDir('/Users/me/.agent-world/library', on === 'yes') : 'ready'),
      write: (k: string) => {
        keys.push(k)
        if (k === '\x1b[B') on = 'yes'
        if (k === '\r' && on === 'yes') open = false
      },
      sleep: async () => undefined
    }
    expect(await answerAddDir(io, true)).toBe(true)
    expect(keys).toEqual(['\x1b[B', '\r'])
  })
})
