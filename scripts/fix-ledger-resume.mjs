// Removes the cost events a resume wrongly added to ledger.jsonl: each time an agent's program was resumed, the whole conversation's total
// was counted again as new spending. Dry run by default (lists them); with --apply a backup copy of the ledger is made first.
//   node scripts/fix-ledger-resume.mjs [--apply] [path/to/ledger.jsonl]
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const MIN_USD = 5
const SHARE = 0.9

/** The cost events that repeat what the agent had already spent: at least $5 and at least 90% of its earlier spending (what is left once earlier repeats are gone). A real turn costs cents. */
export function inflated(events) {
  const kept = new Map()
  const out = []
  for (const e of events) {
    if (e.k !== 'cost' || typeof e.usd !== 'number') continue
    const before = kept.get(e.agent) ?? 0
    if (e.usd >= MIN_USD && before > 0 && e.usd >= SHARE * before) out.push(e)
    else kept.set(e.agent, before + e.usd)
  }
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const apply = args.includes('--apply')
  const file = args.find((a) => !a.startsWith('--')) ?? join(process.env.AW_HOME ?? join(homedir(), '.agent-world'), 'ledger.jsonl')
  if (!existsSync(file)) throw new Error(`No ledger at ${file}`)
  const lines = readFileSync(file, 'utf8').split('\n').filter(Boolean)
  const parsed = lines.map((l) => {
    try {
      return JSON.parse(l)
    } catch {
      return null
    }
  })
  const bad = new Set(inflated(parsed.filter(Boolean)))
  const per = new Map()
  for (const e of bad) per.set(e.name ?? e.agent, (per.get(e.name ?? e.agent) ?? 0) + e.usd)
  for (const e of bad) console.log(`${new Date(e.t).toISOString()}  ${String(e.name ?? e.agent).padEnd(10)} $${e.usd.toFixed(2)}`)
  console.log(`\n${bad.size} events, $${[...per.values()].reduce((a, b) => a + b, 0).toFixed(2)} in all`, [...per].map(([n, v]) => `${n} $${v.toFixed(0)}`).join(', '))
  if (!apply) console.log('Dry run: nothing was changed. Run again with --apply to remove them (a backup copy is made first).')
  else if (bad.size) {
    const backup = `${file}.before-resume-fix-${new Date().toISOString().replace(/[:.]/g, '-')}`
    copyFileSync(file, backup)
    writeFileSync(file, lines.filter((_, i) => !bad.has(parsed[i])).map((l) => `${l}\n`).join(''), { mode: 0o600 })
    console.log(`Removed. The old ledger is kept as ${backup}`)
  }
}
