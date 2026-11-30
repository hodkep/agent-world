import { describe, expect, it } from 'vitest'
// @ts-expect-error a plain .mjs script
import { inflated } from './fix-ledger-resume.mjs'

const cost = (t: number, usd: number, agent = 'a') => ({ k: 'cost', t, agent, usd })

describe('the cost events a resume wrongly added', () => {
  it('finds an event that repeats most of what the agent had spent before it, and not the small ones around it', () => {
    const ev = [cost(1, 40), cost(2, 30), cost(3, 25), cost(4, 95), cost(5, 0.5), cost(6, 95), cost(7, 0.4)]
    expect(inflated(ev).map((e: { t: number }) => e.t)).toEqual([4, 6])
  })
  it('measures against what is left once the repeats are gone, so the same total repeated is found each time', () => {
    const turns = Array.from({ length: 50 }, (_, i) => cost(i + 1, 2))
    const ev = [...turns, cost(100, 100), cost(101, 100), cost(102, 100)]
    expect(inflated(ev).map((e: { t: number }) => e.t)).toEqual([100, 101, 102])
  })
  it('keeps a big real turn: under 90% of the earlier spend, or under five dollars', () => {
    expect(inflated([cost(1, 20), cost(2, 12)])).toEqual([])
    expect(inflated([cost(1, 1), cost(2, 1)])).toEqual([])
  })
  it('works for each agent on its own and leaves other kinds of event alone', () => {
    const ev = [cost(1, 100, 'a'), cost(2, 10, 'b'), { k: 'work', t: 3, agent: 'a', ms: 5 }, cost(4, 100, 'a'), cost(5, 10, 'b')]
    expect(inflated(ev).map((e: { t: number }) => e.t)).toEqual([4, 5])
  })
})
