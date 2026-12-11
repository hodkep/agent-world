import { describe, expect, it } from 'vitest'
import type { LedgerEvent } from './ledger'
import { shareReport } from './attribution'

const at = (day: number, hour: number) => new Date(2026, 10, day, hour).getTime()
const lim = (t: number, usedPct: number, account = 'work', kind: 'weekly' | 'five_hour' = 'weekly', group = 'Claude Code'): LedgerEvent => ({ k: 'limit', t, provider: 'claude', account, group, kind, usedPct })
const cost = (t: number, usd: number, model = 'claude-opus-4-7', account = 'work'): LedgerEvent => ({ k: 'cost', t, agent: 'a', project: 'p', model, usd, provider: 'claude', account })
const NOW = at(5, 12)
const day = (r: ReturnType<typeof shareReport>, d: number) => r.days[d - 1]!.rows.find((x) => x.account === 'work')

describe('how much of an account\'s allowance this app used', () => {
  it('says a day exactly when the app was alone: the account rose by what the app\'s spend costs', () => {
    // Two stretches where only the app worked: $10 of Opus moved the account by 5 points each time, so a dollar is half a point.
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 10), lim(at(3, 10), 15), cost(at(3, 11), 10), lim(at(3, 12), 20)]
    expect(day(shareReport(ev, 2026, 10, 'weekly', NOW), 3)).toMatchObject({ used: 10, mine: 10, learning: false })
  })

  it('does not count another person\'s use as ours, however big the rise (Opus at half price, others adding the other half)', () => {
    // Alone first: $100 of Opus is 5 points. Later the app spends $100 again but the account rises 10: the extra 5 is somebody else's.
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 100), lim(at(3, 10), 15), cost(at(3, 11), 100), lim(at(3, 12), 20), cost(at(4, 9), 100), lim(at(4, 10), 30)]
    const r = shareReport(ev, 2026, 10, 'weekly', NOW)
    expect(day(r, 4)).toMatchObject({ used: 10, mine: 5 })
  })

  it('counts a day\'s rise as ours when the reading came in a stretch without the spend (the allowance ticks up in lumps)', () => {
    // $10 of Opus is 5 points, seen twice. On day 4 the account rises 5 with no spend yet; the spend is in the next stretch, with no rise.
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 10), lim(at(3, 10), 15), cost(at(3, 11), 10), lim(at(3, 12), 20), lim(at(4, 8), 20), lim(at(4, 9), 25), cost(at(4, 10), 10), lim(at(4, 11), 25)]
    expect(day(shareReport(ev, 2026, 10, 'weekly', NOW), 4)).toMatchObject({ used: 5, mine: 5 })
  })

  it('still leaves the rest to others when a day\'s spend, at the rate, explains less than its rise', () => {
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 10), lim(at(3, 10), 15), cost(at(3, 11), 10), lim(at(3, 12), 20), lim(at(4, 8), 20), cost(at(4, 9), 10), lim(at(4, 10), 30)]
    expect(day(shareReport(ev, 2026, 10, 'weekly', NOW), 4)).toMatchObject({ used: 10, mine: 5 })
  })

  it('says "still learning" until the rate has been seen twice, and never claims more than the account rose', () => {
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 10), lim(at(3, 10), 16)]
    const d = day(shareReport(ev, 2026, 10, 'weekly', NOW), 3)!
    expect(d.learning).toBe(true)
    expect(d.mine).toBeLessThanOrEqual(d.used)
  })

  it('learns a rate for each model apart: a dollar of one model is not a dollar of another', () => {
    const ev = [
      lim(at(2, 8), 0), cost(at(2, 9), 10, 'opus'), lim(at(2, 10), 10), cost(at(2, 11), 10, 'opus'), lim(at(2, 12), 20),
      cost(at(3, 9), 10, 'sonnet'), lim(at(3, 10), 25), cost(at(3, 11), 10, 'sonnet'), lim(at(3, 12), 30),
      cost(at(4, 9), 10, 'opus'), cost(at(4, 9), 10, 'sonnet'), lim(at(4, 12), 50)
    ]
    expect(day(shareReport(ev, 2026, 10, 'weekly', NOW), 4)).toMatchObject({ used: 20, mine: 15, learning: false })
  })

  it('leaves out a stretch that crosses a reset, and a rise too small to read a rate from', () => {
    const ev = [lim(at(3, 8), 90), cost(at(3, 9), 10), lim(at(3, 10), 2), lim(at(3, 11), 3), cost(at(3, 12), 10), lim(at(3, 13), 4)]
    const d = day(shareReport(ev, 2026, 10, 'weekly', NOW), 3)!
    expect(d.used).toBe(2)
    expect(d.learning).toBe(true)
  })

  it('forgets a rate older than a week, so a promo that ended is noticed', () => {
    const old = [lim(at(1, 8), 0), cost(at(1, 9), 10), lim(at(1, 10), 10), cost(at(1, 11), 10), lim(at(1, 12), 20)]
    const now = [lim(at(18, 8), 20), cost(at(18, 9), 10), lim(at(18, 10), 25)]
    const d = day(shareReport([...old, ...now], 2026, 10, 'weekly', at(20, 12)), 18)!
    expect(d.mine).toBe(5)
    expect(d.learning).toBe(true)
  })

  it('keeps accounts and the two allowances apart, and ignores a per-model allowance and another program\'s', () => {
    const ev = [lim(at(3, 8), 10), lim(at(3, 10), 15), lim(at(3, 8), 10, 'work', 'five_hour'), lim(at(3, 10), 30, 'work', 'five_hour'), lim(at(3, 8), 1, 'work', 'weekly', 'Claude Code (Fable)'), lim(at(3, 10), 9, 'work', 'weekly', 'Claude Code (Fable)'), lim(at(3, 8), 40, 'team'), lim(at(3, 10), 41, 'team'), { ...lim(at(3, 8), 0), provider: 'agy', group: 'Gemini Models' }, { ...lim(at(3, 10), 90), provider: 'agy', group: 'Gemini Models' }]
    const r = shareReport(ev, 2026, 10, 'weekly', NOW)
    expect(r.days[2]!.rows.map((x) => [x.account, x.used])).toEqual([['work', 5], ['team', 1]])
  })

  it('has a cell for every day of the month, empty where nothing was seen', () => {
    const r = shareReport([], 2026, 10, 'weekly', NOW)
    expect(r.days).toHaveLength(30)
    expect(r.days[0]).toMatchObject({ date: '2026-11-01', rows: [] })
  })

  it('reads the rate from small rises added together: an account that ticks up a point at a time still shows what a dollar costs', () => {
    // Days 1 to 10: $10 of Opus moves the account one point each day, so a dollar is a tenth of a point (seen in two windows of five).
    const learn: LedgerEvent[] = []
    for (let d = 1; d <= 10; d++) learn.push(lim(at(d, 8), d - 1), cost(at(d, 9), 10), lim(at(d, 10), d))
    // Day 14: $5 more, then a jump of 15 with none of the app's spend in it: the jump is not ours.
    const ev = [...learn, lim(at(14, 8), 10), cost(at(14, 9), 5), lim(at(14, 10), 12), lim(at(14, 11), 27)]
    const d = day(shareReport(ev, 2026, 10, 'weekly', at(11, 12)), 14)!
    expect(d.used).toBe(17)
    expect(d.mine).toBeCloseTo(0.5)
    expect(d.learning).toBe(false)
  })

  it('does not add stretches across a reset to read a rate', () => {
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 10), lim(at(3, 10), 11), lim(at(3, 11), 1), cost(at(3, 12), 10), lim(at(3, 13), 2), cost(at(3, 14), 10), lim(at(3, 15), 3)]
    expect(day(shareReport(ev, 2026, 10, 'weekly', NOW), 3)!.learning).toBe(true)
  })

  it('does not hand a stretch\'s whole rise to the app for a trace of a model with no rate yet', () => {
    // Opus is known (half a point a dollar, seen twice). Day 4 holds a rise of 10, twenty cents of Opus and one cent of Haiku, whose rate has not been seen.
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 10), lim(at(3, 10), 15), cost(at(3, 11), 10), lim(at(3, 12), 20), lim(at(4, 8), 20), cost(at(4, 9), 0.2), cost(at(4, 9), 0.01, 'haiku'), lim(at(4, 10), 30)]
    const d = day(shareReport(ev, 2026, 10, 'weekly', NOW), 4)!
    expect(d.used).toBe(10)
    expect(d.mine).toBeCloseTo(0.105)
    expect(d.learning).toBe(false)
  })

  it('still says "up to" for a model with no rate when it is a real part of the spend', () => {
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 10), lim(at(3, 10), 15), cost(at(3, 11), 10), lim(at(3, 12), 20), lim(at(4, 8), 20), cost(at(4, 9), 40, 'haiku'), lim(at(4, 10), 30)]
    const d = day(shareReport(ev, 2026, 10, 'weekly', NOW), 4)!
    expect(d.mine).toBe(10)
    expect(d.learning).toBe(true)
  })

  it('does not take a rate seen once from a window of a trace: the account rose for other reasons, so the "rate" is thousands of points a dollar', () => {
    // Opus is known (half a point a dollar, seen twice). On day 4 the account rises 10 on one cent of Haiku alone; on day 5 there is Haiku spend with a rise.
    const ev = [lim(at(3, 8), 10), cost(at(3, 9), 10), lim(at(3, 10), 15), cost(at(3, 11), 10), lim(at(3, 12), 20), lim(at(4, 8), 20), cost(at(4, 9), 0.01, 'haiku'), lim(at(4, 10), 30), lim(at(5, 8), 30), cost(at(5, 9), 1, 'haiku'), lim(at(5, 10), 31)]
    const d = day(shareReport(ev, 2026, 10, 'weekly', NOW), 5)!
    expect(d.mine).toBeLessThan(1)
  })
})
