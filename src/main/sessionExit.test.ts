import { describe, expect, it } from 'vitest'
import { exitRecord } from './sessionExit'

const base = { t: 1000, agent: 'a1', name: 'ada', provider: 'claude', ranMs: 252_000, activity: 'tool' }

describe('what is written when an agent\'s program ends', () => {
  it('names who ended it when the app did, with the reason', () => {
    expect(exitRecord({ ...base, exitCode: 0, signal: 0, endedBy: 'sleep' })).toEqual({ t: 1000, agent: 'a1', name: 'ada', provider: 'claude', ranSec: 252, activity: 'tool', exitCode: 0, signal: null, endedBy: 'sleep' })
  })
  it('says "outside" when the app did not ask for it, and names the signal that did it', () => {
    expect(exitRecord({ ...base, exitCode: 0, signal: 9 })).toMatchObject({ endedBy: 'outside', signal: 'SIGKILL' })
    expect(exitRecord({ ...base, exitCode: 0, signal: 15 })).toMatchObject({ endedBy: 'outside', signal: 'SIGTERM' })
  })
  it('keeps a signal number it has no name for, and a program that stopped by itself', () => {
    expect(exitRecord({ ...base, exitCode: 1, signal: 0 })).toMatchObject({ endedBy: 'outside', signal: null, exitCode: 1 })
    expect(exitRecord({ ...base, exitCode: 0, signal: 40 }).signal).toBe('40')
  })
})
