import { acctKey, dateKey, type LedgerEvent } from './ledger'
import { normalizeModel } from './prices'

/**
 * How much of an account's allowance this app used. An account only says how full it is, and a login can be shared, so the rise
 * is everyone's. What the app knows is its own spend, per model. A dollar of one model moves the allowance by a rate nobody tells us
 * (a promo, a cache, the plan), so the rate is learned: whenever the account rose while the app worked, rise / spend can only be too
 * high (others add to the rise, never take from it), so the lowest ratio seen for a model is the best rate, and exact once the app
 * was the only user in a stretch. The allowance ticks up in whole points, so a rate is read from a window of consecutive stretches added
 * together until they rise enough, not from single stretches: a point at a time, over a lot of spend, is where the real rate shows.
 */
/** A rise under this many points is too coarse to read a rate from: the percentages are whole numbers, so one point off is a fifth of five, a third of three. Stretches are added up until they reach it. */
const MIN_RISE = 5
/** A model must be this share of the spend in a stretch for the stretch to teach its rate. */
const DOMINANT = 0.8
/** Ratios this close to the lowest count as the same rate seen again. */
const NEAR = 1.15
/** A model with no rate of its own is counted at the highest rate seen for another; it says "still learning" only when that comes to this many points. */
const TRACE = 0.5
/** Only a week of stretches teaches the rate, so a promo that began or ended is noticed. */
const LEARN_MS = 7 * 86_400_000

export interface ShareRow {
  provider: string
  account: string
  /** Points the account's allowance rose that day, whoever used it. */
  used: number
  /** The part of it this app used; with `learning`, at most that much. Worked out for the day as a whole: the allowance ticks up in whole points, so a reading often falls in a stretch with little of the spend that earned it. */
  mine: number
  /** A rate behind `mine` has been seen only once or not at all: `mine` is an upper bound. */
  learning: boolean
}
export interface ShareDay {
  date: string
  rows: ShareRow[]
}

interface Stretch {
  end: number
  /** The one before it was a reset, or there was none: a window does not run across this. */
  fresh: boolean
  rise: number
  by: Map<string, number>
  total: number
}

export function shareReport(events: LedgerEvent[], year: number, month: number, kind: 'five_hour' | 'weekly', now: number): { days: ShareDay[] } {
  const samples = new Map<string, { t: number; pct: number; provider: string; account: string }[]>()
  const spends = new Map<string, { t: number; model: string; usd: number }[]>()
  for (const e of events) {
    // Only Claude's allowance is a share of a plan that is spent in dollars the app also records; another program's windows (Antigravity's) are of another kind.
    if (e.k === 'limit' && e.provider === 'claude' && e.kind === kind && !e.group.includes('(')) {
      const key = acctKey(e.provider, e.account)
      const list = samples.get(key) ?? samples.set(key, []).get(key)!
      list.push({ t: e.t, pct: e.usedPct, provider: e.provider, account: e.account ?? '' })
    } else if (e.k === 'cost' && e.usd > 0) {
      const key = acctKey(e.provider ?? 'claude', e.account)
      const list = spends.get(key) ?? spends.set(key, []).get(key)!
      list.push({ t: e.t, model: normalizeModel(e.model), usd: e.usd })
    }
  }

  const count = new Date(year, month + 1, 0).getDate()
  const days: ShareDay[] = Array.from({ length: count }, (_, i) => ({ date: dateKey(new Date(year, month, i + 1).getTime()), rows: [] }))

  // What the app's spend explains of a day's rise, summed over the day's stretches; capped by the rise once the day is done.
  const explained = new Map<ShareRow, number>()
  for (const [key, list] of samples) {
    list.sort((a, b) => a.t - b.t)
    const mine = (spends.get(key) ?? []).sort((a, b) => a.t - b.t)
    // The spend is sorted too, so each stretch takes the next ones instead of searching all of it again.
    let next = 0
    const stretches: Stretch[] = []
    let broke = true
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1]!
      const b = list[i]!
      const rise = b.pct - a.pct
      // A fall is the allowance resetting: what happened across it is not known.
      if (rise < 0) {
        broke = true
        continue
      }
      const by = new Map<string, number>()
      let total = 0
      while (next < mine.length && mine[next]!.t <= a.t) next++
      for (let j = next; j < mine.length && mine[j]!.t <= b.t; j++) (by.set(mine[j]!.model, (by.get(mine[j]!.model) ?? 0) + mine[j]!.usd), (total += mine[j]!.usd))
      stretches.push({ end: b.t, fresh: broke, rise, by, total })
      broke = false
    }

    // Windows: consecutive stretches added up until they rise enough to read, so rises of a point or two over a lot of spend teach the
    // rate too. A reset ends a window: what happened across it is not known.
    const windows: Stretch[] = []
    let open: Stretch | null = null
    for (const s of stretches) {
      if (s.fresh) open = null
      if (!open) open = { end: s.end, fresh: true, rise: 0, by: new Map(), total: 0 }
      open.end = s.end
      open.rise += s.rise
      open.total += s.total
      for (const [model, usd] of s.by) open.by.set(model, (open.by.get(model) ?? 0) + usd)
      if (open.rise >= MIN_RISE) (windows.push(open), (open = null))
    }

    // The lowest rise-per-dollar of each model, over windows that were mostly that model; and how many windows agreed with it.
    const ratios = new Map<string, number[]>()
    for (const w of windows) {
      if (w.end < now - LEARN_MS) continue
      for (const [model, usd] of w.by) if (usd / w.total >= DOMINANT) (ratios.get(model) ?? ratios.set(model, []).get(model)!).push(w.rise / usd)
    }
    const seen = new Map<string, { r: number; sure: boolean; n: number }>()
    for (const [model, list] of ratios) {
      const r = Math.min(...list)
      seen.set(model, { r, sure: list.filter((x) => x <= r * NEAR).length >= 2, n: list.length })
    }
    // A rate seen in one window only can be a trace of a model in a window the account rose in for other reasons (ten thousand points a
    // dollar). Once any model's rate has been seen twice, those count as not known yet; with none seen twice, they are all there is.
    const twice = [...seen].filter(([, x]) => x.n >= 2)
    const rate = new Map(twice.length ? twice : seen)
    // A model never seen alone gets the highest rate seen: its dollars are not known to move the allowance more than that.
    const top = rate.size ? Math.max(...[...rate.values()].map((x) => x.r)) : null

    const first = samples.get(key)![0]!
    for (const s of stretches) {
      const d = new Date(s.end)
      if (d.getFullYear() !== year || d.getMonth() !== month) continue
      const day = days[d.getDate() - 1]!
      let row = day.rows.find((r) => r.provider === first.provider && r.account === first.account)
      if (!row) day.rows.push((row = { provider: first.provider, account: first.account, used: 0, mine: 0, learning: false }))
      let est = 0
      let unknown = 0
      for (const [model, usd] of s.by) {
        const x = rate.get(model)
        if (x) (est += usd * x.r, (row.learning ||= !x.sure))
        else unknown += usd
      }
      // A model with no rate yet is counted at the highest rate seen; with no rate seen at all, the app used at most what the account rose.
      let guess = 0
      if (unknown > 0) {
        guess = top === null ? s.rise : unknown * top
        if (top === null || guess >= TRACE) row.learning = true
      }
      row.used += s.rise
      explained.set(row, (explained.get(row) ?? 0) + est + guess)
    }
  }
  for (const [row, est] of explained) row.mine = Math.min(row.used, est)
  return { days }
}
