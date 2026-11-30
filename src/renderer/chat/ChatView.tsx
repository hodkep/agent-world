import { unwrapPasted } from '../../shared/pasted'
import { parseAgentMail } from '../../shared/mail'
import { parseHandoff } from '../../shared/handoff'
import { parseWorkflowMessage } from '../../shared/workflowMessage'
import { WorkflowReceipt } from './WorkflowReceipt'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react'
import type { PaletteCommand } from '../../shared/api'
import type { ChatItem, HookInfo } from '../../shared/chat'
import type { Activity, ProcInfo, RemoteState } from '../../shared/types'
import { PICKABLE_MODES, cssColor, modeInfo } from '../../shared/modes'
import { type NeedActions, NeedPanel, type Need, needTitle } from '../panel/InputDialog'
import { OfficeStrip } from './OfficeStrip'
import { type Row, type Sent, highlight, markdownSpans, norm, queuedTexts, rowText, spanLabel, toMarkdown, toRows } from './format'
import { QuoteMark } from './QuoteMark'
import { UndoStack, type Snap } from './undo'
import { AgentIdContext } from '../files/context'
import { EventChips } from './EventChips'
import { NEAR_END, READER_MS, followsEnd } from './followEnd'
import { JUMPED, SETTLED, fromView, lastJump, neighbour, place, show } from './userJump'
import { back, fresh, newer, older, onFirstLine, onLastLine, type Recall } from './historyNav'
import { pickedMessage, type ViewInfo } from '../panel/picker'
import { Lightbox, Picture } from './Images'
import { AttachmentViewer } from './ImageEditor'
import { A2UI_EVENT, Markdown } from './markdown'
import { describeAnswer, parseFormAnswer, surfaceIn, type Surface } from './a2ui'
import { UserText } from './Mentions'
import { describeCommand, ranFor } from './procView'
import { MessageEditor, type EditorHandle } from './MessageEditor'
import { CrewLine } from './Crew'
import { Delegation } from './Delegation'
import type { SubagentInfo } from '../../shared/chat'
import type { PictureSet } from './gallery'
import { sendMessageCard } from './subagentMessage'
import { StepGroupView } from './StepGroupView'
import { BrowserCard } from './BrowserCard'
import { type BrowserGroup, groupBrowser } from './browserGroup'
import { OfficeLine } from './OfficeLine'
import { type OfficeGroup, broadcastCall, groupOffice } from './officeCalls'
import { BroadcastSentCard, WaveIcon } from './BroadcastCard'
import { type StepGroup, groupSteps } from './stepGroups'
import { type ToolRun, ToolCard } from './ToolCard'
import { WatchLine } from './WatchCards'
import { type AgentActions, type AgentInfo, ModelChip, MoreMenu, UsageRing } from './AgentControls'
import { OutlineIcon } from '../panel/IconButton'
import { PixelIcon } from './PixelIcon'
import { LibrarySlips, useLibraryUses } from './LibrarySlips'
import { ADD_SELECTION_EVENT } from '../addSelection'
import { hint, jumpsToLatest, keysOf, matches } from '../shortcuts'
import { placeInline, refreshFor, slipsFor, startsBefore, type Slip } from './slips'
import { HelpCard } from './HelpCard'
import { arrange, type Desc, type Pack } from '../../shared/chatLayout'
import { PackView, WidgetSlot, useChatLayout, useChatMod } from './layoutUi'
import { ChatMenu } from './ChatMenu'
import { useClock } from './useClock'
import { noteKey, noteSent } from './ticks'
import { type MeterName, metersFor } from '../../shared/widgets'
import type { UsageLimits } from '../../shared/usage'
import { startClock, whileShown } from '../clock'

/** How long the agent is shown working on the strength of a sent message alone, if nothing confirms the turn. */
const EAGER_MS = 8000
const BUSY: Activity[] = ['thinking', 'researching', 'implementing', 'running', 'delegating', 'compacting']
const VERB: Partial<Record<Activity, string>> = {
  thinking: 'is thinking',
  researching: 'is reading',
  implementing: 'is writing code',
  running: 'is running a command',
  delegating: 'is delegating',
  compacting: 'is compacting the conversation'
}

const SOURCE_TAG: Record<PaletteCommand['source'], string> = {
  'built-in': 'built-in',
  'project skill': 'skill',
  'project command': 'command',
  'your skill': 'skill',
  'your command': 'command',
  'plugin skill': 'skill',
  'plugin command': 'command'
}

interface Suggestion {
  label: string
  hint: string
  /** What replaces text[from, to]. */
  insert: string
  from: number
  to: number
  tag?: string
}

const drafts = new Map<string, string>()
const errText = (err: unknown) => (err instanceof Error ? err.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '') : String(err))

function Copy({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      className="copy-btn"
      onClick={() =>
        void navigator.clipboard.writeText(text).then(() => {
          setDone(true)
          setTimeout(() => setDone(false), 1200)
        })
      }
    >
      {done ? 'Copied' : label}
    </button>
  )
}

export function ChatView({
  agentId,
  agentName,
  activity,
  detail,
  mode,
  asleep,
  need,
  gate,
  track,
  stepCard,
  moreNeeds,
  needActions,
  visible,
  focusTick,
  jump,
  info,
  actions,
  limits,
  todosUpdated,
  waitingSubagents,
  outgoing,
  receipts,
  remote,
  onWake,
  onTerminal
}: {
  agentId: string
  agentName: string
  /** Subagents waiting on you (a permission request), by id. */
  waitingSubagents?: Set<string>
  /** Work this agent handed to others, to show in the conversation. */
  outgoing?: Extract<ChatItem, { kind: 'handoff-out' }>[]
  /** Cards for what the person did on a workflow that the agent was not told, drawn where they happened. */
  receipts?: Extract<ChatItem, { kind: 'user' }>[]
  /** Whether this agent is continued from a phone; absent when its program cannot be. */
  remote?: RemoteState
  activity: Activity
  detail?: string
  /** Claude's permission mode as last reported. */
  mode?: string
  asleep: boolean
  /** What the agent is waiting on you for, if anything: answered right here, in the conversation. */
  need: Need | null
  /** The workflow's plan gate, when this agent's plan waits for the person. */
  gate?: ReactNode
  /** Where this agent's open run stands, shown above the conversation. */
  track?: ReactNode
  /** The step that waits for the person, as the last thing in the conversation. */
  stepCard?: ReactNode
  moreNeeds: number
  needActions: NeedActions
  visible: boolean
  focusTick: number
  /** Open the chat at a message (a todo points at the one it was made or finished in); `n` changes each time it is asked. */
  jump?: { itemId: string; excerpt: string; n: number } | null
  info?: AgentInfo
  actions: AgentActions
  limits: UsageLimits
  /** How many todos this agent changed since it was hired, for a widget that shows it; null when not known. */
  todosUpdated?: number | null
  onWake: () => void
  onTerminal: () => void
}) {
  const waiting = need ? needTitle(need).toLowerCase() : null
  const [items, setItems] = useState<ChatItem[]>([])
  const [sent, setSent] = useState<(Sent & { at: number })[]>([])
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState<string | null>(null)
  const [zoomed, setZoomed] = useState<string | null>(null)
  // The pictures of one message, opened on one of them, to step through.
  const [gallery, setGallery] = useState<PictureSet | null>(null)
  const showPicture = (src: string, set?: PictureSet) => (set ? setGallery(set) : setZoomed(src))
  const log = useRef<HTMLDivElement>(null)
  const stick = useRef(true)
  const [away, setAway] = useState(false)
  const session = useRef('')
  // Claude reports that a turn began a moment after the message is sent, and sometimes late. Until it does, an agent that was free
  // (idle, waiting, or one that has not yet reported anything) is shown working from the moment of sending, and not otherwise (a slash command may start no turn, so it does not count).
  const [eagerAt, setEagerAt] = useState(0)
  const realBusy = BUSY.includes(activity)
  const busy = realBusy || (eagerAt > 0 && (activity === 'idle' || activity === 'waiting' || activity === 'asleep'))
  useEffect(() => {
    if (!eagerAt) return
    if (realBusy) {
      console.debug(`[aw] ${agentName} reported working ${Date.now() - eagerAt} ms after the message was sent`)
      return setEagerAt(0)
    }
    const t = setTimeout(() => setEagerAt(0), EAGER_MS)
    return () => clearTimeout(t)
  }, [eagerAt, realBusy, agentName])
  // Once the agent is free, a queued message that the transcript still does not show was dropped.
  useEffect(() => {
    if (busy) return
    const t = setTimeout(() => setSent((cur) => cur.filter((x) => x.at > Date.now() - 20_000)), 20_000)
    return () => clearTimeout(t)
  }, [busy, sent.length])
  const [stopping, setStopping] = useState(false)
  const [needProgress, setNeedProgress] = useState('')
  // A card can be closed while the agent keeps waiting; a strip brings it back, and a different ask shows its card again.
  const [closedNeed, setClosedNeed] = useState<string | null>(null)
  const needKey = need ? JSON.stringify(need) : null
  const needClosed = needKey !== null && closedNeed === needKey
  const closeNeed = () => setClosedNeed(needKey)
  // How long this turn has been going, counted live: from your last message, or from when this view saw the agent start
  // if it started by itself (a subagent report, a queued message).
  // Counts up only while this chat is showing: every agent's chat is mounted, and one that is behind the others is not redrawn each second for a time nobody reads.
  const now = useClock(busy && visible)
  const busySince = useRef(0)
  const idleAt = useRef(0)
  useEffect(() => {
    if (!busy) return void (idleAt.current = Date.now(), (busySince.current = 0))
    busySince.current ||= Date.now()
  }, [busy])
  const lastUserAt = items.findLast((i) => i.kind === 'user')?.at ?? 0
  const turnStart = lastUserAt >= idleAt.current ? lastUserAt : busySince.current
  // Like Claude's terminal: a tool that is running shows its own time; thinking and the rest show the time since the message.
  const stepClock = useRef({ key: '', at: 0 })
  const stepKey = `${activity}|${detail ?? ''}`
  if (stepClock.current.key !== stepKey) stepClock.current = { key: stepKey, at: Date.now() }
  const onStep = busy && ['running', 'implementing', 'researching', 'delegating'].includes(activity)
  const timeFrom = onStep ? Math.max(stepClock.current.at, turnStart) : turnStart
  const turnSec = busy && timeFrom ? Math.max(0, Math.floor((now - timeFrom) / 1000)) : 0
  useEffect(() => {
    if (!busy) setStopping(false)
  }, [busy])
  useEffect(() => {
    if (!stopping) return
    const t = setTimeout(() => setStopping(false), 8000)
    return () => clearTimeout(t)
  }, [stopping])

  // A chat is read when it is first shown, not when the app starts: a loader stands in for the conversation until the newest part of it is in.
  const [loading, setLoading] = useState(false)
  const [moreBefore, setMoreBefore] = useState(false)
  const [fileBytes, setFileBytes] = useState(0)
  const asked = useRef(false)
  const askNow = useRef<() => void>(() => {})
  /** Messages put in front by "earlier", which the cap on what is kept leaves alone. */
  const extra = useRef(0)
  useEffect(() => {
    let alive = true
    asked.current = false
    const load = () =>
      void window.aw.chatGet(agentId).then((c) => {
        if (!alive) return
        session.current = c.sessionId
        extra.current = 0
        setItems(c.items)
        setLoading(c.loading)
        setMoreBefore(c.more)
        setFileBytes(c.bytes)
      })
    askNow.current = () => {
      if (asked.current) return
      asked.current = true
      load()
    }
    // What happens to a chat nobody has looked at is of no interest yet: it is read in full when it is first shown.
    const reload = () => asked.current && load()
    const offItems = window.aw.onChatItems((id, sid, more) => {
      if (id !== agentId || !asked.current) return
      if (sid !== session.current) return load()
      setItems((cur) => {
        const seen = new Set(cur.map((i) => i.id))
        const fresh = more.filter((i) => !seen.has(i.id))
        return fresh.length ? [...cur, ...fresh].slice(-(800 + extra.current)) : cur
      })
    })
    const offReset = window.aw.onChatReset((id) => id === agentId && reload())
    return () => {
      alive = false
      offItems()
      offReset()
    }
  }, [agentId])
  useEffect(() => {
    if (visible) askNow.current()
  }, [visible, agentId])
  // A short read shows no loader at all: it would only flash.
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!loading) return setSlow(false)
    const t = setTimeout(() => setSlow(true), 150)
    return () => clearTimeout(t)
  }, [loading])

  // What this agent handed to others is not in its conversation file: it joins the conversation where it was sent.
  const merged = useMemo(() => {
    if (!outgoing?.length && !receipts?.length) return items
    const out = [...items]
    for (const o of [...(outgoing ?? []), ...(receipts ?? [])].sort((a, b) => a.at - b.at)) {
      let at = out.length
      while (at > 0 && out[at - 1]!.at > o.at && out[at - 1]!.at > 0) at--
      out.splice(at, 0, o)
    }
    return out
  }, [items, outgoing, receipts])
  // What waits in Claude's own queue shows only while the agent works: a line left behind by a session that ended is not waiting for anything.
  const allRows = useMemo(() => toRows(merged, sent).filter((r) => !(r.kind === 'user' && r.waiting && !realBusy)), [merged, sent, realBusy])
  // What the library did for this agent, shown beside the message it answered: pointed at, read, and the text it started with.
  const lib = useLibraryUses(agentId)
  const slipsByRow = useMemo(() => {
    const users = allRows.filter((r) => r.kind === 'user' && !r.pending && !parseAgentMail(r.text) && !parseWorkflowMessage(r.text))
    const ats = users.map((r) => (r.kind === 'user' ? (r.at ?? 0) : 0))
    const starts = startsBefore(lib.uses, ats)
    const told = (launch?: number) => lib.uses.filter((x) => x.how === 'delivered' && x.launch === launch).length
    // A situation the agent met mid-run is shown beside the tool call that showed it; the message keeps what it pointed at itself.
    const inline = new Map<string, Slip[]>()
    const byUser = new Map(users.map((r, k) => {
      const from = ats[k]!
      const to = ats[k + 1] ?? Infinity
      const tools = allRows.flatMap((x) => (x.kind === 'tool' && x.run.at !== undefined && x.run.at >= from && x.run.at < to ? [{ id: x.id, at: x.run.at }] : []))
      const placed = placeInline(tools, slipsFor(lib.uses, from, to))
      for (const [id, v] of placed.inline) inline.set(id, v)
      return [r.id, { slips: placed.rest, refresh: refreshFor(lib.uses, from, to), starts: starts.get(k) ?? [], told: told(starts.get(k)?.[0]?.launch) }]
    }))
    return { byUser, inline }
  }, [allRows, lib.uses])
  // After a rewind Claude writes nothing until the next message, so the rewound messages are hidden here until it does.
  // A /btw side question is answered in Claude's own overlay; it shows here until dismissed and is not part of the conversation.
  const [btw, setBtw] = useState<{ question: string; answer: string | null } | null>(null)
  useEffect(() => window.aw.onBtw((id, b) => id === agentId && setBtw(b)), [agentId])
  // Closed here at once; the program's overlay is closed too (or, if it has not opened yet, as soon as it does).
  const dismissBtw = () => {
    setBtw(null)
    void window.aw.closeBtw(agentId)
  }
  const [cut, setCut] = useState<string | null>(null)
  // After an Esc with nothing after your last message Claude takes it back: it is hidden here, whether it is still "Sending…" or already saved, until you send again.
  const takenBack = useRef(0)
  // Once you send again only what was saved before that stays hidden, so the same words sent again show.
  const [gone, setGone] = useState<{ text: string; until: number } | null>(null)
  useEffect(
    () =>
      window.aw.onComposerPrefill((id, t) => {
        if (id !== agentId) return
        if (Date.now() - takenBack.current < 5000) return setGone({ text: norm(t), until: Infinity })
        const hit = [...allRows].reverse().find((r) => r.kind === 'user' && !r.pending && r.text.includes(t.slice(0, 40)))
        if (hit) setCut(hit.id)
      }),
    [agentId, allRows]
  )
  const visible_ = useMemo(() => {
    const at = cut ? allRows.findIndex((r) => r.id === cut) : -1
    const rest = at < 0 ? allRows : allRows.filter((r, i) => i < at || ('pending' in r && r.pending))
    return gone ? rest.filter((r) => !(r.kind === 'user' && norm(r.text) === gone.text && (r.pending ? gone.until === Infinity : (r.at ?? 0) < gone.until))) : rest
  }, [allRows, cut, gone])
  // Searching keeps the whole conversation in place and marks the matches in it; it does not cut the rows down.
  const found = visible_
  const searching = !!query?.trim()
  // Long conversations render only the latest rows; older ones load on request so the view stays quick.
  const [shown, setShown] = useState(WINDOW)
  useEffect(() => setShown(WINDOW), [agentId])
  const rows = useMemo(() => (!searching && found.length > shown ? found.slice(-shown) : found), [found, shown, searching])
  // POC: the person's layout rules say where rows sit (in the chat, as a count, under the reply, hidden); no rules is the chat as it always was.
  const layout = useChatLayout()
  const behind = useChatMod().widgets.some((w) => w.slot === 'chat-behind')
  // The only numbers a widget is ever given; it asks for them by name and gets nothing else of the app's.
  const widgetMeters = (want: MeterName[]) => metersFor(want, { limits, tokens: info?.tokens ?? null, costUsd: info?.costUsd, todosUpdated })
  const arranged = useMemo(() => {
    type Drawn = Row | StepGroup | OfficeGroup | BrowserGroup
    const settle = (rs: Row[]) => groupOffice(groupSteps(groupBrowser(rs))) as Drawn[]
    if (searching) return settle(rows)
    const out: (Drawn | Pack<Drawn>)[] = []
    let run: Row[] = []
    const flush = () => (out.push(...settle(run)), (run = []))
    for (const x of arrange(rows, layout, describeRow)) {
      if (x.kind === 'pack') (flush(), out.push({ ...x, items: settle(x.items) }))
      else run.push(x)
    }
    flush()
    return out
  }, [rows, searching, layout])
  // A todo asks for a message: open the chat at it and flash it, or, when it is gone (the conversation was cleared), show what it said.
  const [flash, setFlash] = useState<string | null>(null)
  const [lost, setLost] = useState<string | null>(null)
  useEffect(() => {
    if (!jump) return
    // A task made from a message you sent points at it by its words until the transcript has it.
    const norm = (s: string) => s.replace(/\s+/g, ' ').trim()
    const words = norm(jump.excerpt).slice(0, 60)
    const at = found.findIndex((r) => (jump.itemId ? r.id === jump.itemId : r.kind === 'user' && !!words && norm(r.text).startsWith(words)))
    setLost(null)
    if (at < 0) return setLost(jump.excerpt || 'That message is no longer in this conversation.')
    stick.current = false
    setShown((n) => Math.max(n, found.length - at + 5))
    setFlash(found[at]!.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jump?.n])
  useEffect(() => {
    if (!flash) return
    const el = log.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(flash)}"]`)
    if (!el) return
    el.scrollIntoView({ block: 'center' })
    el.classList.add('flash')
    const t = setTimeout(() => (el.classList.remove('flash'), setFlash(null)), 2400)
    return () => clearTimeout(t)
  }, [flash, rows])

  // Loading earlier messages must not move what is being read: the browser does not hold the view at the very top, so the first message in view is put back where it was.
  const reading = useRef<{ el: HTMLElement; top: number } | null>(null)
  const holdPlace = () => {
    const l = log.current
    const top = l?.getBoundingClientRect().top ?? 0
    const el = l && [...l.querySelectorAll<HTMLElement>('.msg')].find((m) => m.getBoundingClientRect().bottom > top)
    reading.current = el ? { el, top: el.getBoundingClientRect().top - top } : null
  }
  const olderBusy = useRef(false)
  // What is held is shown first; when all of it is, the file is asked for the next older part.
  const showEarlier = () => {
    if (rows.length < found.length) {
      holdPlace()
      return setShown((n) => n + WINDOW)
    }
    if (!moreBefore || olderBusy.current) return
    olderBusy.current = true
    void window.aw
      .chatEarlier(agentId)
      .then((r) => {
        holdPlace()
        extra.current += r.items.length
        setItems((cur) => {
          const seen = new Set(cur.map((i) => i.id))
          const older = r.items.filter((i) => !seen.has(i.id))
          return older.length ? [...older, ...cur] : cur
        })
        setMoreBefore(r.more)
        setShown((n) => n + r.items.length + 1)
      })
      .finally(() => (olderBusy.current = false))
  }
  useLayoutEffect(() => {
    const l = log.current
    const r = reading.current
    reading.current = null
    if (l && r?.el.isConnected) l.scrollTop += r.el.getBoundingClientRect().top - l.getBoundingClientRect().top - r.top
  }, [shown])

  // Every match of the search, marked with the page's own highlighting; `at` is the one being looked at.
  const [hits, setHits] = useState(0)
  const [at, setAt] = useState<number | null>(null)
  const ranges = useRef<Range[]>([])
  useEffect(() => setAt(null), [query])
  useEffect(() => {
    const q = query?.trim().toLowerCase()
    const root = log.current
    if (!q || !root || !visible) {
      ranges.current = []
      setHits(0)
      return
    }
    const list: Range[] = []
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const text = n.nodeValue!.toLowerCase()
      // Text inside a folded-away section cannot be looked at, so it is not a match.
      // The agent's name above a reply is a label, not something said: a yellow block on it hid its letters.
      if (!text.includes(q) || !n.parentElement?.checkVisibility() || n.parentElement.closest('.who')) continue
      for (let i = text.indexOf(q); i >= 0; i = text.indexOf(q, i + q.length)) {
        const r = new Range()
        r.setStart(n, i)
        r.setEnd(n, i + q.length)
        list.push(r)
      }
    }
    ranges.current = list
    setHits(list.length)
    // Start at the newest match.
    setAt((a) => (list.length === 0 ? null : a === null || a >= list.length ? list.length - 1 : a))
    CSS.highlights.set('find', new Highlight(...list))
    return () => void CSS.highlights.delete('find')
  }, [query, rows, visible])
  useEffect(() => {
    const r = at === null ? undefined : ranges.current[at]
    if (!r) return
    // The match looked at lies inside the highlight of every match; at the same priority the later of the two wins the text colour, so it needs a higher one.
    const current = new Highlight(r)
    current.priority = 1
    CSS.highlights.set('find-current', current)
    stick.current = false
    r.startContainer.parentElement?.scrollIntoView({ block: 'center' })
    return () => void CSS.highlights.delete('find-current')
  }, [at, hits])
  const step = (d: number) => hits > 0 && setAt((a) => (((a ?? 0) + d) % hits + hits) % hits)

  // Follow the conversation while the reader is at the bottom; leave them alone once they scroll up.
  // Rows grow after they are added (markdown, pictures, a streaming reply), so staying at the end is a standing job:
  // watch the rows and pin again whenever one changes height.
  useEffect(() => {
    const el = log.current
    if (!el) return
    const pin = () => {
      if (stick.current) el.scrollTop = el.scrollHeight
    }
    pin()
    const watch = new ResizeObserver(pin)
    // Every row, not only the newest: an earlier reply that was not drawn yet grows when it comes into view, and pushes the end away just the same.
    for (const c of el.children) watch.observe(c)
    const raf = requestAnimationFrame(() => requestAnimationFrame(pin))
    return () => {
      watch.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [rows, busy, waiting, visible])

  // A scroll is the reader's when the wheel, a key or the pointer (the scrollbar) was just used; the rest is layout moving things.
  const readerAt = useRef(0)
  const pointerHeld = useRef(false)
  const reader = () => (readerAt.current = performance.now())
  // The Latest button and its shortcut: to the end, and follow it again.
  const toLatest = () => ((log.current!.scrollTop = log.current!.scrollHeight), (stick.current = true), setAway(false))
  // The key works wherever the click was, not only inside the conversation: on the header, the office or the tab bar the focus is outside it. A dialog or menu open takes the key for itself.
  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !log.current || chatEl.current?.contains(e.target as Node) || !jumpsToLatest(e, e.target)) return
      if (document.querySelector('[role="menu"], [role="dialog"], dialog[open]')) return
      e.preventDefault()
      toLatest()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toLatest only reads refs and a setter
  }, [visible])
  useEffect(() => {
    const up = () => (pointerHeld.current = false)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => (window.removeEventListener('pointerup', up), window.removeEventListener('pointercancel', up))
  }, [])
  // Going to one of your messages is leaving the end on purpose (see show): the rows that grow while it settles must not pull the view back down.
  // While it settles, the end being near (a jump to the last message) must not turn following on, or the next row to grow would pull the view down off the message.
  const jumping = useRef(false)
  useEffect(() => {
    const el = log.current
    const left = () => ((jumping.current = true), (stick.current = false), setAway(true))
    const settled = () => (jumping.current = false)
    el?.addEventListener(JUMPED, left)
    el?.addEventListener(SETTLED, settled)
    return () => (el?.removeEventListener(JUMPED, left), el?.removeEventListener(SETTLED, settled))
  }, [])
  const lastTop = useRef(0)
  const onScroll = () => {
    const el = log.current!
    const up = el.scrollTop < lastTop.current
    lastTop.current = el.scrollTop
    const now = { gap: el.scrollHeight - el.scrollTop - el.clientHeight }
    const byReader = pointerHeld.current || performance.now() - readerAt.current < READER_MS
    const follow = jumping.current && !byReader ? false : followsEnd({ gap: now.gap, byReader, was: stick.current, up })
    stick.current = follow
    // Scrolling up to the top asks for what is before it, without a click.
    if (up && byReader && el.scrollTop < 160 && (rows.length < found.length || moreBefore)) showEarlier()
    // The Latest button is for when the end is out of reach, not for the few pixels a slow scroll up has just made.
    setAway(!follow && now.gap >= NEAR_END)
  }

  const send = useCallback(
    async (text: string) => {
      setError(null)
      setGone((g) => g && { ...g, until: Date.now() })
      const p = { id: `pending-${Date.now()}`, text: text.trim(), at: Date.now(), queued: busy }
      // /clear empties the conversation at once (the main process does the same on its side); a busy agent only queues it.
      // A /btw side question is answered in its own card and is no message of the conversation: nothing waits to be sent, and it goes at once even when the agent is busy.
      const side = /^\/btw\s/i.test(p.text)
      if (/^\/clear$/i.test(p.text) && !p.queued) {
        setItems([])
        setSent([])
      } else if (!side) setSent((cur) => [...cur, p])
      // The card is there at once, with its question and "Answering…", and is filled in when the program's overlay shows the answer.
      if (side) setBtw({ question: p.text.replace(/^\/btw\s+/i, ''), answer: null })
      stick.current = true
      if (!p.queued && !p.text.startsWith('/')) setEagerAt(Date.now())
      try {
        await window.aw.chatSend(agentId, text)
      } catch (err) {
        setEagerAt(0)
        if (side) setBtw(null)
        setSent((cur) => cur.filter((x) => x.id !== p.id))
        // A /clear that did not go through leaves the conversation as it was.
        void window.aw.chatGet(agentId).then((c) => setItems(c.items))
        setError(errText(err))
        throw err
      }
      // If the transcript never shows it (the agent dropped it), stop pretending after a while. A queued one waits for the step to end, which can take minutes: see the effect below.
      if (!p.queued && !side) setTimeout(() => setSent((cur) => cur.filter((x) => x.id !== p.id)), 20_000)
    },
    [agentId, busy]
  )

  // A button pressed in a form the agent drew (A2UI) in this chat answers it.
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ agentId?: string; text: string }>).detail
      if (d?.agentId === agentId && visible) void send(d.text).catch(() => {})
    }
    window.addEventListener(A2UI_EVENT, on)
    return () => window.removeEventListener(A2UI_EVENT, on)
  }, [agentId, send, visible])

  // Words selected in one of the agent's replies, or in what its tools and commands printed, offer "Ask": they go into the message box as a quote.
  const chatEl = useRef<HTMLDivElement>(null)
  const [pick, setPick] = useState<{ text: string; x: number; y: number; nx: number } | null>(null)
  // "Ask" opens a small box where the button was: what is typed there becomes the words under the quote.
  const [asking, setAsking] = useState<string | null>(null)
  const askingRef = useRef(false)
  askingRef.current = asking !== null
  // The words picked, as a range: focus in the little box stops the page drawing its own selection, so while it is open they are marked with a highlight of ours.
  const pickRange = useRef<Range | null>(null)
  useEffect(() => {
    if (asking === null || !pickRange.current || typeof CSS === 'undefined' || !CSS.highlights) return
    CSS.highlights.set('ask-selection', new Highlight(pickRange.current))
    return () => void CSS.highlights.delete('ask-selection')
  }, [asking === null])
  useEffect(() => {
    const look = () => {
      // Focusing the little box would otherwise read as the selection going away.
      if (askingRef.current) return
      const sel = window.getSelection()
      const el = log.current
      const root = chatEl.current
      if (!sel || sel.isCollapsed || sel.rangeCount === 0 || !el || !root) return setPick(null)
      const found = sel.getRangeAt(0)
      const reply = (found.startContainer instanceof Element ? found.startContainer : found.startContainer.parentElement)?.closest('.msg.assistant, .msg.note, .msg.shell, .tc')
      if (!reply || !el.contains(reply)) return setPick(null)
      // A triple click on a paragraph ends the selection at the start of whatever follows, outside the reply: trim it back to the reply.
      // Words that really reach into another message are not offered.
      let range = found
      if (!reply.contains(found.endContainer)) {
        range = found.cloneRange()
        range.setEnd(reply, reply.childNodes.length)
        if (range.toString().trim() !== sel.toString().trim()) return setPick(null)
      }
      const text = range.toString().trim()
      if (!text) return setPick(null)
      pickRange.current = range.cloneRange()
      const r = range.getBoundingClientRect()
      const c = root.getBoundingClientRect()
      const mid = r.left - c.left + r.width / 2
      const x = Math.max(8, Math.min(c.width - 148, mid - 64))
      setPick({ text, x, nx: mid - x, y: Math.max(4, r.top - c.top - 46) })
    }
    document.addEventListener('selectionchange', look)
    return () => document.removeEventListener('selectionchange', look)
  }, [])
  const quote = (note = '') => {
    if (!pick) return
    chatEl.current?.dispatchEvent(new CustomEvent('aw-quote', { detail: { text: pick.text, note: note.trim() } }))
    window.getSelection()?.removeAllRanges()
    setAsking(null)
    setPick(null)
  }
  // The box that opens in place of the button is wider than the button: once it is open it is moved so that it lies inside the conversation, with the notch still under the middle of the words.
  const askBox = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = askBox.current
    const root = chatEl.current
    if (asking === null || !pick || !el || !root) return
    const x = Math.max(8, Math.min(root.clientWidth - el.offsetWidth - 8, pick.x + pick.nx - 64))
    if (Math.abs(x - pick.x) >= 1) setPick({ ...pick, x, nx: pick.x + pick.nx - x })
  }, [asking === null, pick?.x])
  const pickRef = useRef(pick)
  pickRef.current = pick
  const askingNow = useRef(asking)
  askingNow.current = asking
  const cancelAsk = () => (setAsking(null), setPick(null))
  // The key does what the Ask button does: it opens the box for a question about the words (and leaves it be when it is already open).
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ handled: boolean }>).detail
      if (d.handled || !pickRef.current) return
      d.handled = true
      if (askingNow.current === null) setAsking('')
    }
    window.addEventListener(ADD_SELECTION_EVENT, on)
    return () => window.removeEventListener(ADD_SELECTION_EVENT, on)
  }, [])
  // A click anywhere else puts the box away.
  useEffect(() => {
    if (asking === null) return
    const away = (e: MouseEvent) => !(e.target as Element | null)?.closest?.('.ask-selection') && cancelAsk()
    window.addEventListener('mousedown', away)
    return () => window.removeEventListener('mousedown', away)
  }, [asking === null])

  return (
    <AgentIdContext.Provider value={agentId}>
    <div
      className={`chat ${behind ? 'has-behind' : ''}`}
      data-agent={agentId}
      ref={chatEl}
      hidden={!visible}
      // Focusable, so a click anywhere in the conversation puts the keyboard here and Esc works without clicking the box first.
      tabIndex={-1}
      onKeyDown={(e) => {
        if (['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) reader()
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') (e.preventDefault(), setQuery((q) => q ?? ''))
        // Mod+Alt+↓ goes to the latest message, from the message box too; Cmd+↓ does when nothing is being typed in (in the box it is the caret's).
        else if (jumpsToLatest(e, e.target) && log.current) (e.preventDefault(), toLatest())
        // Alt+↑ / Alt+↓ jump between the messages you sent, from the one last jumped to or else from what is on screen.
        else if (e.altKey && !e.metaKey && !e.ctrlKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && log.current) {
          e.preventDefault()
          const dir = e.key === 'ArrowUp' ? -1 : 1
          const here = lastJump(log.current)
          const to = here ? neighbour(log.current, here, dir) : fromView(log.current, dir, stick.current)
          if (to) show(to)
        }
        // A side question's card closes with Esc, as its overlay does in the terminal.
        else if (e.key === 'Escape' && btw && !e.nativeEvent.isComposing && !document.querySelector('[role="menu"], [role="dialog"], dialog[open]')) (e.preventDefault(), dismissBtw())
        // With a question open the first Esc closes its card (the agent keeps waiting) and the next one stops the agent, as with the list of completions.
        else if (e.key === 'Escape' && need && !needClosed && !e.nativeEvent.isComposing && !document.querySelector('[role="menu"], [role="dialog"], dialog[open]')) (e.preventDefault(), closeNeed())
        // Esc interrupts the agent from anywhere in the conversation, unless a menu or dialog is open: that takes the Esc to close itself.
        else if (e.key === 'Escape' && busy && !stopping && !e.nativeEvent.isComposing && !document.querySelector('[role="menu"], [role="dialog"], dialog[open]')) {
          setStopping(true)
          // With nothing after your last message yet, Claude takes it back: it leaves the conversation and returns to the box with what went with it.
          const last = allRows.at(-1)
          const unsent = last?.kind === 'user' && !parseAgentMail(last.text) && !parseWorkflowMessage(last.text) ? last.text : undefined
          if (unsent !== undefined) (takenBack.current = Date.now(), window.dispatchEvent(new CustomEvent('aw:unsend', { detail: { agentId } })))
          void window.aw.chatInterrupt(agentId, unsent)
        }
      }}
    >
      <WidgetSlot slot="chat-behind" meters={widgetMeters} />
      <OfficeStrip agentId={agentId} agentName={agentName} visible={visible} />
      {pick && (
        <div ref={askBox} className={`ask-selection ${asking === null ? '' : 'open'}`} style={{ left: pick.x, top: pick.y, ['--nx' as string]: `${pick.nx}px` }}>
          {asking === null ? (
            <button onMouseDown={(e) => e.preventDefault()} onClick={() => setAsking('')} title={`Ask about the selected words (${keysOf('add-selection')})`}>
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 3h12v8H8l-3.5 3v-3H2z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              Ask {agentName}
            </button>
          ) : (
            <form onSubmit={(e) => (e.preventDefault(), quote(asking))}>
              <input
                autoFocus
                aria-label={`Ask ${agentName} about the selection`}
                placeholder={`Ask ${agentName}…`}
                value={asking}
                onChange={(e) => setAsking(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), cancelAsk())}
              />
              <button type="submit" title="Add the quote and your words to the message box, to edit before sending">Add</button>
            </form>
          )}
        </div>
      )}
      {query !== null && (
        <div className="chat-tools">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') (setQuery(null), e.stopPropagation())
              // Enter goes to the previous (older) match, Shift+Enter to the next, as the buttons do.
              else if (e.key === 'Enter') (e.preventDefault(), step(e.shiftKey ? 1 : -1))
            }}
            placeholder="Search this conversation…"
            aria-label="Search this conversation"
            autoFocus
          />
          <span className="chat-count" aria-live="polite">{!searching ? '' : hits === 0 ? 'No matches' : `${(at ?? 0) + 1} of ${hits}`}</span>
          <button className="chat-step" onClick={() => step(-1)} disabled={hits === 0} aria-label="Previous match" title="Previous (older) match: Enter">↑</button>
          <button className="chat-step" onClick={() => step(1)} disabled={hits === 0} aria-label="Next match" title="Next (newer) match: Shift+Enter">↓</button>
          <button onClick={() => setQuery(null)}>Close</button>
        </div>
      )}
      <ChatMenu agentId={agentId} agentName={agentName} working={!['idle', 'waiting', 'asleep'].includes(activity)} remote={remote} markdown={() => toMarkdown(allRows, agentName)} onSearch={() => setQuery('')} />
      {track}
      <WidgetSlot slot="chat-top" meters={widgetMeters} />
      <div className="chat-log" ref={log} onScroll={onScroll} onWheel={reader} onTouchMove={reader} onPointerDown={() => ((pointerHeld.current = true), reader())} role="log" aria-label={`Conversation with ${agentName}`} aria-live="polite">
        {rows.length === 0 && loading && slow && <ChatLoading name={agentName} bytes={fileBytes} />}
        {rows.length === 0 && !loading && (
          <p className="chat-empty">
            { asleep ? `${agentName} is asleep. Wake them to continue this conversation.` : `Say something to ${agentName}. The conversation appears here as it happens.`}
          </p>
        )}
        {lost !== null && (
          <section className="msg note td-lost" role="note" aria-label="Message not found">
            <b>That message is no longer in this chat.</b> It said: “{lost}”
            <button onClick={() => setLost(null)} aria-label="Dismiss">×</button>
          </section>
        )}
        {(rows.length < found.length || moreBefore) && (
          <button className="earlier" onClick={showEarlier}>
            {rows.length < found.length ? `Show earlier (${found.length - rows.length} more)` : 'Show earlier'}
          </button>
        )}
        {arranged.map(function draw(r, at, list): ReactNode {
          if (r.kind === 'pack') return <PackView key={r.id} pack={r} draw={(i) => draw(i, 0, [i])} />
          const here = r.kind === 'group' ? r.steps.flatMap((x) => slipsByRow.inline.get(x.id) ?? []) : r.kind === 'office' || r.kind === 'browser' ? r.calls.flatMap((x) => slipsByRow.inline.get(x.id) ?? []) : slipsByRow.inline.get(r.id) ?? []
          // A step with a note beside it gets the same wrapper as a message does: a margin for the note in a wide chat, the note under it in a narrow one.
          const withNote = (el: ReactElement) => (here.length ? <div key={r.id} className="turn step"><div className="turn-row">{el}</div><LibrarySlips slips={here} starts={[]} told={0} items={lib.items} /></div> : el)
          if (r.kind === 'group') return withNote(<StepGroupView key={r.id} group={r} active={busy && list.slice(at + 1).every((x) => x.kind === 'user' && x.pending)} onImage={showPicture} />)
          if (r.kind === 'browser') return withNote(<BrowserCard key={r.id} group={r} agentId={agentId} agentName={agentName} working={busy && list.slice(at + 1).every((x) => x.kind === 'user' && x.pending)} onOpenPreview={(id) => window.dispatchEvent(new CustomEvent('aw-open-preview', { detail: { agentId: id } }))} onImage={showPicture} />)
          if (r.kind === 'office') return withNote(<OfficeLine key={r.id} group={r} working={busy && list.slice(at + 1).every((x) => x.kind === 'user' && x.pending)} onImage={showPicture} />)
          const lb = slipsByRow.byUser.get(r.id)
          const row = <RowView key={r.id} row={r} agentId={agentId} agentName={agentName} busy={busy} asleep={asleep} onImage={showPicture} onRewind={(text) => void window.aw.rewindTo(agentId, text).catch((err) => setError(errText(err)))} onTakeBack={() => {
            const words = queuedTexts(allRows)
            void window.aw.chatUnqueue(agentId).then((ok) => {
              if (!ok) return
              setSent((cur) => cur.filter((x) => !x.queued))
              window.dispatchEvent(new CustomEvent('aw:composer-add', { detail: { agentId, text: words.join('\n') } }))
            })
          }} formOf={(id) => { for (let i = rows.length - 1; i >= 0; i--) { const x = rows[i]!; if (x.kind === 'assistant') { const s = surfaceIn(x.text, id); if (s) return s } } return undefined }} />
          if (!lb || (!lb.starts.length && !lb.slips.length && !lb.refresh)) return withNote(row)
          // A message with notes gets a wrapper that adds nothing to a narrow chat and gives a wide one a margin for them; the others are left as they were (the chat's selectors count on it).
          return (
            <div key={r.id} className="turn">
              {lb.starts.length > 0 && <LibrarySlips slips={[]} starts={lb.starts} told={lb.told} items={lib.items} />}
              {row}
              {(lb.slips.length > 0 || lb.refresh) && <LibrarySlips slips={lb.slips} starts={[]} told={0} items={lib.items} refresh={lb.refresh} />}
            </div>
          )
        })}
        {busy && (
          <div className="live" role="status">
            <span className="dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {stopping ? `Stopping ${agentName}…` : `${agentName} ${VERB[realBusy ? activity : 'thinking']}`}
            {!stopping && detail ? <span className="live-detail"> · {detail}</span> : null}
            {turnSec >= 1 && <span className="live-time" aria-hidden="true">{spanLabel(turnSec)}</span>}
          </div>
        )}
        {stepCard}
      </div>
      {need && needClosed && (
        <div className="chat-banner" role="status">
          <span>{agentName} is waiting for you · {needTitle(need).toLowerCase()}</span>
          <button onClick={() => setClosedNeed(null)}>Show</button>
        </div>
      )}
      {need && !needClosed && (
        <section className={`inline-need dialog kind-${need.kind}`} aria-label={`${agentName} is waiting for you`}>
          <header className="dialog-bar">
            <span className="blip" aria-hidden="true" />
            <b className="inline-who">{agentName}</b>
            <span className="dialog-kind">{needTitle(need)}</span>
            {need.kind === 'question' && needProgress && <span className="dialog-count">{needProgress}</span>}
            {moreNeeds > 0 && <span className="dialog-more">+{moreNeeds} waiting</span>}
            <button className="dialog-x" onClick={closeNeed} aria-label="Close (Esc)" title="Close (Esc); the agent keeps waiting" />
          </header>
          <NeedPanel need={need} actions={needActions} onFinishInTerminal={onTerminal} onProgress={setNeedProgress} />
        </section>
      )}
      {gate}
      {error && (
        <div className="chat-banner" role="alert">
          <span>{error}</span>
          <button onClick={onTerminal}>Open terminal</button>
        </div>
      )}
      {btw && (
        <section className="btw" aria-label="Side question">
          <div className="btw-q">
            <b>/btw</b> {btw.question}
          </div>
          <div className="btw-a" role="status">{btw.answer ?? 'Answering…'}</div>
          <button onClick={dismissBtw}>Dismiss</button>
        </section>
      )}
      {!asleep && (
        <div className="statusrow">
          <ProcBar agentId={agentId} visible={visible} />
          <CrewLine agentId={agentId} managerName={agentName} waiting={waitingSubagents} />
          <WatchLine
            runs={rows.flatMap((r) => (r.kind === 'tool' ? [r.run] : []))}
            agentId={agentId}
            agentName={agentName}
            jump={(key) => log.current?.querySelector<HTMLElement>(`[data-watch="${CSS.escape(key)}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })}
          />
        </div>
      )}
      <WidgetSlot slot="above-composer" meters={widgetMeters} />
      <Composer
        agentId={agentId}
        agentName={agentName}
        asleep={asleep}
        busy={busy}
        blocked={!!waiting}
        mode={mode}
        visible={visible}
        focusTick={focusTick}
        info={info}
        actions={actions}
        limits={limits}
        onSend={send}
        onWake={onWake}
        onStop={() => void window.aw.chatInterrupt(agentId)}
        stopping={stopping}
        onStopping={setStopping}
        onError={setError}
        onImage={showPicture}
        latest={
          away ? (
            <button className="jump" title={hint('latest')} onClick={toLatest}>
              Latest
            </button>
          ) : null
        }
      />
      {zoomed !== null && <Lightbox src={zoomed} onClose={() => setZoomed(null)} />}
      {gallery !== null && <Lightbox src={gallery.pictures[gallery.index]!.src} set={gallery} onClose={() => setGallery(null)} />}
    </div>
    </AgentIdContext.Provider>
  )
}

/** What a layout rule can see of a row: its kind, the tools it ran, its words, and whether it went wrong. */
function describeRow(r: Row): Desc {
  switch (r.kind) {
    case 'tool':
      return { kind: 'tool', tools: [r.run.name], text: `${r.run.name} ${JSON.stringify(r.run.input).slice(0, 400)} ${(r.run.result?.text ?? '').slice(0, 200)}`, bad: !!r.run.result?.isError }
    case 'events':
      return { kind: 'event', tools: [], text: r.chips.map((c) => c.text).join(' '), bad: r.chips.some((c) => c.tone === 'bad' || c.event === 'failed') }
    case 'note':
      return { kind: r.hook ? 'hook' : r.event ? 'event' : 'note', tools: [], text: `${r.text} ${r.detail ?? ''}`, bad: r.tone === 'bad' || r.event === 'failed' }
    case 'delegation':
      return { kind: 'delegation', tools: ['Task'], text: r.calls.map((c) => `${c.subagentType} ${c.description}`).join(' '), bad: false }
    case 'assistant':
      return { kind: 'assistant', tools: [], text: r.text, bad: false }
    case 'user':
    case 'handoff-out':
    case 'shell':
    case 'command':
    case 'image':
    case 'report':
    case 'thinking':
      return { kind: r.kind === 'handoff-out' ? 'handoff' : r.kind, tools: [], text: 'text' in r ? r.text : 'command' in r ? r.command : 'body' in r ? r.body : '', bad: false }
  }
}

/** Commands and servers running under the agent, with a way to stop them. */
const WINDOW = 150

/** Stands in for a conversation that is being read the first time: the agent at a small desk, and how much there is to read. */
function ChatLoading({ name, bytes }: { name: string; bytes: number }) {
  return (
    <div className="chat-loading" role="status">
      <svg viewBox="0 0 16 12" width="64" height="48" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="0" y="9" width="16" height="3" fill="#c68e57" />
        <rect x="0" y="9" width="16" height="1" fill="#94613a" />
        <rect x="9" y="3" width="6" height="5" fill="#d9d5c8" />
        <rect x="10" y="4" width="4" height="3" fill="#0f1d26" />
        <rect x="11" y="5" width="2" height="1" fill="#6ad0e0" />
        <g className="cl-type">
          <rect x="3" y="2" width="3" height="3" fill="#f0c9a0" />
          <rect x="3" y="1" width="3" height="1" fill="#5a3a22" />
          <rect x="2" y="5" width="5" height="4" fill="#f2c230" />
          <rect x="6" y="6" width="3" height="1" fill="#f0c9a0" />
        </g>
      </svg>
      <span>Loading the conversation with {name}…</span>
      <div className="cl-track" aria-hidden="true">
        <u />
      </div>
      {bytes >= 1 << 20 && <small>reading {Math.round(bytes / (1 << 20))} MB</small>}
    </div>
  )
}

/** A command the agent left running, with when it started (worked out when it was listed, and kept steady between lists). */
type Running = ProcInfo & { since: number }

function ProcBar({ agentId, visible }: { agentId: string; visible: boolean }) {
  const [procs, setProcs] = useState<Running[]>([])
  const take = (list: ProcInfo[]) =>
    setProcs((old) => {
      const at = Date.now()
      const next = list.map((p) => {
        const since = at - p.age * 1000
        const was = old.find((o) => o.pid === p.pid && o.command === p.command)
        return { ...p, since: was && Math.abs(was.since - since) < 2500 ? was.since : since }
      })
      return old.length === next.length && old.every((o, i) => o.pid === next[i]!.pid && o.since === next[i]!.since && o.command === next[i]!.command) ? old : next
    })
  useEffect(() => {
    // Only the chat on screen, and only while the window is not hidden: every chat stays mounted, and each look is a `ps` of the whole machine.
    if (!visible) return
    let live = true
    const tick = () => void window.aw.listProcs(agentId).then((p) => live && take(p))
    tick()
    const stop = startClock(tick, whileShown, 3000)
    return () => {
      live = false
      stop()
    }
  }, [agentId, visible])
  const [open, setOpen] = useState(false)
  // The times count up while the list is open.
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!open) return
    setNow(Date.now())
    return startClock(() => setNow(Date.now()))
  }, [open])
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), setOpen(false))
    window.addEventListener('mousedown', away)
    window.addEventListener('keydown', esc, true)
    return () => {
      window.removeEventListener('mousedown', away)
      window.removeEventListener('keydown', esc, true)
    }
  }, [open])
  // Nothing left to list: the pop-up has nothing to show, so it closes with the last command.
  useEffect(() => {
    if (!procs.length) setOpen(false)
  }, [procs.length])
  if (!procs.length) return null
  const stop = (pid: number) => void window.aw.stopProc(agentId, pid).then(() => window.aw.listProcs(agentId).then(take))
  return (
    <div className="procbar" ref={wrap}>
      <button className="procs-btn" onClick={() => setOpen((o) => !o)} aria-haspopup="dialog" aria-expanded={open}>
        <span className="procs-dot" aria-hidden="true" />
        {procs.length} {procs.length === 1 ? 'command' : 'commands'} running
      </button>
      {open && (
        <div className="procs-pop" role="dialog" aria-label="Running processes">
          <header className="procs-head">
            <b>Running</b>
            <span className="procs-n">{procs.length}</span>
            {procs.length > 1 && (
              <button className="procs-all" onClick={() => procs.forEach((p) => stop(p.pid))}>
                Stop all
              </button>
            )}
          </header>
          <ul className="procs-list">
            {procs.map((p) => {
              const c = describeCommand(p.command)
              return (
                <li key={p.pid}>
                  <span className="procs-dot" aria-hidden="true" />
                  <span className="procs-what" title={p.command}>
                    <span className="procs-name">{c.name}</span>
                    {c.rest && <code>{c.rest}</code>}
                  </span>
                  <span className="procs-since">
                    <small>running</small>
                    {ranFor((now - p.since) / 1000)}
                  </span>
                  <span className="procs-pid" title="Process id">{p.pid}</span>
                  <button className="procs-stop" onClick={() => stop(p.pid)} aria-label={`Stop ${p.command}`}>
                    <i aria-hidden="true" />
                    Stop
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

/** Two small arrows beside one of your messages: to the message you sent before it, and the one after. Shown on hover or focus. */
function JumpButtons() {
  const [at, setAt] = useState({ at: 0, of: 0 })
  const root = useRef<HTMLSpanElement>(null)
  // Where this message is among yours is read when the pointer or focus reaches the message, so it is right whatever came since.
  useEffect(() => {
    const msg = root.current?.closest<HTMLElement>('[data-user-msg]')
    if (!msg) return
    const look = () => {
      const log = msg.closest('.chat-log')
      if (log) setAt(place(log, msg))
    }
    msg.addEventListener('mouseenter', look)
    msg.addEventListener('focusin', look)
    return () => {
      msg.removeEventListener('mouseenter', look)
      msg.removeEventListener('focusin', look)
    }
  }, [])
  const go = (dir: 1 | -1) => {
    const msg = root.current?.closest<HTMLElement>('[data-user-msg]')
    const log = msg?.closest('.chat-log')
    const to = msg && log ? neighbour(log, msg, dir) : null
    if (to) show(to)
  }
  return (
    <span className="msg-jump" ref={root}>
      <button onClick={() => go(-1)} disabled={at.at <= 1} aria-label="Previous message you sent" title={`Previous message you sent${at.of ? ` (${at.at} of ${at.of})` : ''} · Alt+↑`}>
        ▲
      </button>
      <button onClick={() => go(1)} disabled={at.at === 0 || at.at >= at.of} aria-label="Next message you sent" title={`Next message you sent${at.of ? ` (${at.at} of ${at.of})` : ''} · Alt+↓`}>
        ▼
      </button>
    </span>
  )
}

export function RowView({ row: r, agentId, agentName, busy, asleep, onImage, onRewind, onTakeBack, formOf }: { row: Row; agentId: string; agentName: string; busy: boolean; asleep: boolean; onImage: (src: string, set?: PictureSet) => void; onRewind: (text: string) => void; onTakeBack?: () => void; /** The form (by its surface id) an answer in this chat was given to, so the answer is drawn in its words. */ formOf?: (surfaceId: string) => Surface | undefined }) {
  switch (r.kind) {
    case 'user': {
      const mail = parseAgentMail(r.text)
      if (mail) {
        const { broadcast, ...plain } = mail
        return parseHandoff(mail.body) ? <HandoffCard who={mail.from} body={mail.body} /> : <AgentMailCard {...plain} {...(broadcast && { label: 'Broadcast from', tag: 'Broadcast', tone: 'go' as const, broadcast: true, route: `${broadcast.also.length ? `also sent to: ${broadcast.also.join(', ')}` : 'sent to you only'} · reply to “${mail.from}” only` })} />
      }
      // What the person pressed on a workflow card is a receipt on their side, with the sentence the agent got folded under it.
      const receipt = parseWorkflowMessage(r.text)
      if (receipt) return <WorkflowReceipt msg={receipt} rowId={r.id} {...(r.id.startsWith('receipt:') && { local: true })} {...(r.at !== undefined && { at: r.at })} {...(r.pending && { pending: true })} />
      // The answer to a form is drawn as a card in the form's words; the text the agent got is folded under it.
      const answer = parseFormAnswer(r.text)
      if (answer) {
        const form = formOf?.(answer.surfaceId)
        const said = form ? describeAnswer(form, answer.sourceComponentId, answer.context) : { rows: Object.entries(answer.context).map(([label, v]) => ({ label, value: typeof v === 'string' ? v : JSON.stringify(v) })) }
        return (
          <div className={`msg user ${r.pending ? 'pending' : ''}`} data-user-msg data-row={r.id}>
            <JumpButtons />
            <FormAnswerCard title={said.title} rows={said.rows} raw={answer.raw} />
            {r.pending && <span className="msg-meta">{r.queued ? 'Queued: sends when the agent finishes its current step' : 'Sending…'}</span>}
          </div>
        )
      }
      return (
        <div className={`msg user ${r.pending ? 'pending' : ''}`} data-user-msg data-row={r.id}>
          <JumpButtons />
          <Clamped>
            <UserText agentId={agentId} text={r.text} onImage={onImage} />
          </Clamped>
          {!r.pending && (
            <div className="user-acts">
              <Copy text={r.text} />
              {!busy && !asleep && (
                <button className="rewind-btn" onClick={() => onRewind(r.text.replace(/@"[^"]*"\s*/g, '').trim() || r.text)} title="Go back to before this message: restore the conversation, and the code too where the agent's program tracked changes">
                  Rewind
                </button>
              )}
            </div>
          )}
          {r.pending && <span className="msg-meta">{r.queued ? 'Queued: sends when the agent finishes its current step' : 'Sending…'}</span>}
          {r.takeback && (
            <button className="msg-takeback" title="Take every queued message back into the input box: Claude has no way to take back just one" onClick={onTakeBack}>
              <svg viewBox="0 0 9 9" aria-hidden="true">
                <path d="M2 1h1v1H2zM1 2h1v1H1zM0 3h1v1H0zM1 4h1v1H1zM2 5h1v1H2zM1 3h5v1H1zM5 3h2v1H5zM6 4h2v1H6zM7 5h1v2H7zM5 7h2v1H5z" />
              </svg>
              Take back
            </button>
          )}
        </div>
      )
    }
    case 'image':
      return (
        <div className="msg user">
          <Picture src={r.src} onOpen={onImage} label="Attached picture" />
        </div>
      )
    case 'shell':
      return (
        <div className="msg shell">
          <pre className="tc-cmd">
            <span aria-hidden="true">! </span>
            {r.command}
          </pre>
          {r.out && (r.out.stdout || r.out.stderr) && (
            <pre className={`shell-out ${r.out.stderr && !r.out.stdout ? 'is-error' : ''}`}>{[r.out.stdout, r.out.stderr].filter(Boolean).join('\n')}</pre>
          )}
        </div>
      )
    case 'command':
      return (
        <div className="msg cmd">
          <code>
            {r.name} {r.args}
          </code>
        </div>
      )
    case 'assistant':
      return (
        <div className="msg assistant" data-row={r.id}>
          {r.hooks?.map((h, i) => <HookStrip key={i} hook={h} agentName={agentName} />)}
          <div className="who">
            {agentName}
            <Copy text={r.text} />
          </div>
          <Markdown text={r.text} agentId={agentId} />
          {r.took !== undefined && <div className="msg-meta">worked for {spanLabel(r.took)}</div>}
        </div>
      )
    case 'thinking':
      return (
        <div className="msg think">
          <span className="tc-dot" aria-hidden="true" /> {r.took ? `Thought for ${spanLabel(r.took)}` : 'Thought about it'}
        </div>
      )
    case 'delegation':
      return <Delegation agentId={agentId} calls={r.calls} />
    case 'report':
      return <SubagentReport agentId={agentId} subagentId={r.agentId} body={r.body} />
    case 'tool':
      if (broadcastCall(r.run.name)) return <BroadcastSentCard run={r.run} agentId={agentId} />
      return r.run.name === 'SendMessage' ? <SendMessageCard agentId={agentId} run={r.run} /> : <ToolCard run={r.run} working={busy} onImage={onImage} />
    case 'handoff-out':
      return <HandoffCard who={r.to} body={r.text} out status={r.status} />
    case 'events':
      return <EventChips chips={r.chips} />
    case 'note':
      return r.detail ? <SummaryNote text={r.text} detail={r.detail} label={r.detailLabel} /> : <div className="msg note">{r.text}</div>
  }
}

/** What a subagent handed back when it finished, as the same kind of card as a message from another agent, named after its task. */
function SubagentReport({ agentId, subagentId, body }: { agentId: string; subagentId: string; body: string }) {
  const [name, setName] = useState('subagent')
  useEffect(() => {
    let alive = true
    void window.aw.subagents(agentId).then((l) => {
      const s = l.find((x) => x.agentId === subagentId)
      if (alive && s) setName(`${s.type} · ${s.description}`)
    }, () => {})
    return () => void (alive = false)
  }, [agentId, subagentId])
  return <AgentMailCard from={name} body={body} expectsReply={false} label="Report from" tag="Report" />
}

/** The agent's own SendMessage call, as the sending side of a mail card: who it went to, what it said and what became of it. */
function SendMessageCard({ agentId, run }: { agentId: string; run: ToolRun }) {
  const [infos, setInfos] = useState<SubagentInfo[]>([])
  const answered = !!run.result
  useEffect(() => {
    let alive = true
    void window.aw.subagents(agentId).then((l) => alive && setInfos(l), () => {})
    return () => void (alive = false)
  }, [agentId, answered])
  const c = sendMessageCard(run.input, run.result, infos)
  return <AgentMailCard from={c.name} body={c.body} expectsReply={false} label={c.label} tag={c.tag} tone={c.tone} summary={c.summary} route={c.route} />
}

const HANDOFF = { review: 'Review', continue: 'Continue', answer: 'Answer' } as const

/** Work another agent handed over, as a card: what is asked, which branch, how to read it; the words it was given are behind a button. */
function HandoffCard({ who, body, out, status }: { who: string; body: string; out?: boolean; status?: 'queued' | 'delivered' | 'dropped' }) {
  const h = parseHandoff(body)!
  return (
    <article className={`mail handoff-card ${out ? 'out' : ''}`} aria-label={`Hand-off ${out ? 'to' : 'from'} agent ${who}`}>
      <header className="mail-head">
        <span className="mail-from">
          <span className="mail-lbl">Hand-off {out ? 'to' : 'from'}</span> “{who}”
        </span>
        <span className="mail-tag ask">{HANDOFF[h.kind]}</span>
        {status && <span className={`mail-tag ho-status ${status}`}>{status === 'queued' ? 'waiting its turn' : status === 'dropped' ? 'not delivered' : 'delivered'}</span>}
      </header>
      <dl className="ho-kv">
        <dt>Branch</dt>
        <dd><code>{h.branch}</code> from <code>{h.base}</code></dd>
        {h.read && (<><dt>Read with</dt><dd><code>{h.read}</code></dd></>)}
        {h.note && (<><dt>Note</dt><dd>{h.note}</dd></>)}
      </dl>
      <details className="ho-told">
        <summary>What it was told</summary>
        <pre>{body}</pre>
      </details>
    </article>
  )
}

/** What another agent sent: a card of its own, cut to two lines until asked for, so it is never mistaken for something you typed. */
/** The answer you gave to a form: its question, each field in words, and what the agent got folded under. */
function FormAnswerCard({ title, rows, raw }: { title?: string; rows: { label: string; value: string }[]; raw: string }) {
  return (
    <article className="ans" aria-label="Your answer to the form">
      <header className="ans-head">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M2 7h2v2H2zM4 9h2v2H4zM6 7h2v2H6zM8 5h2v2H8zM10 3h2v2h-2z" /></svg>
        <span>{title ?? 'Form'}</span>
        <span className="ans-tag">Answered</span>
      </header>
      {rows.length > 0 && <dl className="ans-rows">{rows.map((x, i) => <div key={i}><dt className="ans-k">{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
      <details><summary>What the agent got</summary><pre>{raw}</pre></details>
    </article>
  )
}

function AgentMailCard({ from, body, expectsReply, label = 'From agent', tag, summary, tone, route, broadcast }: { from: string; body: string; expectsReply: boolean; /** A broadcast: the wave and the yellow rim. */ broadcast?: boolean; label?: string; tag?: string; /** A title over the words. */ summary?: string; tone?: 'go' | 'ok' | 'bad' | 'wait'; /** A line under the words, always shown. */ route?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [long, setLong] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => !open && setLong(el.scrollHeight > el.clientHeight + 1)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [open])
  return (
    <article className={`mail ${open ? 'open' : 'folded'}${broadcast ? ' bc' : ''}`} aria-label={broadcast ? `Broadcast from agent ${from}` : label.startsWith('To ') ? `Message ${label.toLowerCase()} ${from}` : `Message from agent ${from}`}>
      <header className="mail-head">
        {broadcast ? <WaveIcon /> : <svg className="mail-env" viewBox="0 0 14 10" aria-hidden="true">
          <rect width="14" height="10" fill="currentColor" />
          <path fill="var(--ink)" d="M0 0h14v1H0zM0 9h14v1H0zM0 0h1v10H0zM13 0h1v10h-1zM1 1h1v1H1zM2 2h1v1H2zM3 3h1v1H3zM4 4h1v1H4zM5 5h3v1H5zM8 5h1v1H8zM9 4h1v1H9zM10 3h1v1h-1zM11 2h1v1h-1zM12 1h1v1h-1z" />
        </svg>}
        <span className="mail-from">
          <span className="mail-lbl">{label}</span> “{from}”
        </span>
        <span className={`mail-tag ${expectsReply ? 'ask' : ''} ${tone ?? ''}`}>{tag ?? (expectsReply ? 'Asks for a reply' : 'Reply')}</span>
      </header>
      {summary && <p className="mail-sum">{summary}</p>}
      <div ref={box} className="mail-body">
        {body.split(/(`[^`]+`)/).map((part, i) => (part.length > 2 && part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part))}
      </div>
      {(long || open || route) && (
        <footer className="mail-foot">
          {route ? <span className="mail-route" title={route}>{route}</span> : open && expectsReply && <span className="mail-route">reply → send_message to “{from}”</span>}
          {(long || open) && (
            <button aria-expanded={open} onClick={() => setOpen(!open)}>
              <span>{open ? 'Show less' : 'Read more'}</span>
              <svg viewBox="0 0 9 6" aria-hidden="true">
                <path d="M0 0h2v1h1v1h1v1h1V2h1V1h1V0h2v1H8v1H7v1H6v1H5v1H4V5H3V4H2V3H1V2H0z" />
              </svg>
            </button>
          )}
        </footer>
      )}
    </article>
  )
}

/** A long message kept to a few lines until asked for; the whole text stays in the page so it can be selected and quoted. */
function Clamped({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [long, setLong] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => !open && setLong(el.scrollHeight > el.clientHeight + 1)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [open])
  return (
    <>
      <div ref={box} className={`clamp ${open ? '' : 'clamped'} ${long && !open ? 'fade' : ''}`}>
        {children}
      </div>
      {(long || open) && (
        <button className="clamp-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Show less' : 'Show more'}
        </button>
      )}
    </>
  )
}

/** What a hook told the agent just before this reply: a strip above the reply, with the findings a click away. */
function HookStrip({ hook, agentName }: { hook: HookInfo; agentName: string }) {
  const [open, setOpen] = useState(false)
  const count = hook.issues ?? (hook.findings.length || undefined)
  const verdict = count !== undefined ? `${count} issue${count === 1 ? '' : 's'}` : /\bno\b[^.]*\bissues?\b/i.test(hook.title) ? 'No issues' : ''
  return (
    <div className={`hook-strip ${open ? 'open' : ''}`}>
      <div className="hook-row">
        <OutlineIcon name="flag" />
        <span className="hook-sub">
          {agentName.charAt(0).toUpperCase() + agentName.slice(1)} replied after {hook.source ? <b>{hook.source}</b> : 'a'} {hook.source ? '· ' : ''}
          {hook.event} hook{verdict ? ` · ${verdict}` : ''}
        </span>
        <button className="hook-toggle" aria-expanded={open} aria-label={open ? 'Hide details' : 'Show details'} title={open ? 'Hide details' : 'Show details'} onClick={() => setOpen(!open)}>
          <OutlineIcon name="chevron" />
        </button>
      </div>
      {open && (
        <div className="hook-body">
          {hook.findings.length > 0 ? (
            hook.findings.map((f, i) => (
              <div key={i}>
                <span className="hook-ref">{f.ref}</span>
                <span className="hook-rule">{f.rule}</span>
                <span className="hook-text">{f.text}</span>
              </div>
            ))
          ) : (
            <div>
              <span className="hook-text">{hook.title}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/** The summary /compact leaves behind is for the model, and what a hook said is long, so both sit behind a button. */
function SummaryNote({ text, detail, label = 'summary' }: { text: string; detail: string; label?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="msg note summary">
      <span>{text}</span>
      <button className="clamp-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? `Hide ${label}` : `Show ${label}`}
      </button>
      {open && <div className="summary-body">{detail}</div>}
    </div>
  )
}

interface Attachment {
  id: string
  name: string
  path: string
  /** A local preview for pictures. */
  preview?: string
  /** Set when it is a thing picked on the Preview page: the words that go with it, sent with the message but not shown in the box. */
  context?: { text: string; label: string; /** The screen size the page was seen at, for something picked in the Preview. */ view?: ViewInfo; /** Where it came from, as the chip says: Preview, Code. */ source?: string; /** Where to bring the code back to. */ jump?: { path: string; from: number; to: number } }
}

function Composer({
  agentId,
  agentName,
  asleep,
  busy,
  blocked,
  mode,
  visible,
  focusTick,
  info,
  actions,
  limits,
  onSend,
  onWake,
  onStop,
  stopping,
  onStopping,
  onError,
  onImage,
  latest
}: {
  agentId: string
  agentName: string
  asleep: boolean
  busy: boolean
  blocked: boolean
  mode?: string
  visible: boolean
  focusTick: number
  info?: AgentInfo
  actions: AgentActions
  limits: UsageLimits
  onSend: (text: string) => Promise<void>
  onWake: () => void
  onStop: () => void
  stopping: boolean
  onStopping: (v: boolean) => void
  onError: (msg: string) => void
  onImage: (src: string) => void
  /** The button that jumps to the newest message: it rides on the top edge of the box, wherever the box grows to. */
  latest?: React.ReactNode
}) {
  const [text, setText] = useState(() => drafts.get(agentId) ?? '')
  const [commands, setCommands] = useState<PaletteCommand[]>([])
  const [help, setHelp] = useState(false)
  const [files, setFiles] = useState<string[]>([])
  const [at, setAt] = useState(0)
  // Esc closes the open list of completions; it stays closed until the words before the caret change.
  const [dismissed, setDismissed] = useState<string | null>(null)
  const [caret, setCaret] = useState(0)
  const [attached, setAttached] = useState<Attachment[]>([])
  // The attached picture being looked at full size, where it can also be edited.
  const [viewing, setViewing] = useState<string | null>(null)
  // Words quoted from a reply sit above the box as cards; they join the message as "> " lines when it is sent.
  const [quotes, setQuotes] = useState<{ text: string; note: string; open?: boolean }[]>([])
  const [over, setOver] = useState(false)
  const [modeOpen, setModeOpen] = useState(false)
  const [switching, setSwitching] = useState(false)
  const box = useRef<EditorHandle>(null)
  // The box itself (or the asleep bar that stands in for it): quotes are heard from the conversation around it, whichever is showing.
  const root = useRef<HTMLDivElement>(null)
  const pick = useRef<HTMLInputElement>(null)
  const sent = useRef<string[]>([])
  // Walking back through the messages sent from this box with ↑ ↓; the draft being typed is kept and comes back.
  const walk = useRef<Recall>(fresh)
  const [walkAt, setWalkAt] = useState(-1)
  const setWalk = (r: Recall) => {
    walk.current = r
    setWalkAt(r.index)
  }
  // Ctrl+R: the words being searched for, kept while pressing it again to reach older matches.
  const search = useRef<string | null>(null)
  const shell = text.startsWith('!')
  // Every change to the message goes through `edit`, so undo and redo see completions, recalled messages and pastes too.
  const undo = useRef<UndoStack>(null!)
  undo.current ??= new UndoStack({ text, caret: text.length })
  const edit = (next: string, kind: 'type' | 'edit' = 'edit', caret = next.length) => {
    noteKey(agentId)
    undo.current.record({ text: next, caret }, kind, Date.now())
    setText(next)
    setCaret(caret)
  }
  const restore = (s: Snap | null) => {
    if (!s) return
    setText(s.text)
    setCaret(s.caret)
    requestAnimationFrame(() => box.current?.setSelectionRange(s.caret, s.caret))
  }
  const step = (redo: boolean) => restore(redo ? undo.current.redo() : undo.current.undo())
  // The Edit menu and the right-click menu ask the box to undo too; they get the same history.
  useEffect(() => {
    const el = box.current
    const on = (e: Event) => {
      const t = (e as InputEvent).inputType
      if (t !== 'historyUndo' && t !== 'historyRedo') return
      e.preventDefault()
      step(t === 'historyRedo')
    }
    el?.addEventListener('beforeinput', on)
    return () => el?.removeEventListener('beforeinput', on)
  })
  // What the last message was made of, kept until the next one, so Esc before an answer can put all of it back: the words, the pictures and files, the quotes.
  const lastSent = useRef<{ value: string; attached: Attachment[]; quotes: typeof quotes } | null>(null)
  const unsentAt = useRef(0)
  useEffect(() => {
    const on = (e: Event) => (e as CustomEvent<{ agentId: string }>).detail.agentId === agentId && (unsentAt.current = Date.now())
    window.addEventListener('aw:unsend', on)
    return () => window.removeEventListener('aw:unsend', on)
  }, [agentId])
  // Messages taken back from Claude's queue join what is already typed, on a new line, so a draft is never lost.
  const textNow = useRef(text)
  textNow.current = text
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ agentId: string; text: string }>).detail
      if (d.agentId !== agentId || !d.text) return
      edit(textNow.current.trim() ? `${textNow.current.replace(/\s+$/, '')}\n${d.text}` : d.text)
      box.current?.focus()
    }
    window.addEventListener('aw:composer-add', on)
    return () => window.removeEventListener('aw:composer-add', on)
  }, [agentId])
  useEffect(
    () =>
      window.aw.onComposerPrefill((id, t) => {
        if (id !== agentId) return
        const mine = lastSent.current
        if (mine && Date.now() - unsentAt.current < 5000) {
          if (mine.value) sent.current.shift()
          edit(mine.value)
          setAttached(mine.attached)
          setQuotes(mine.quotes)
          lastSent.current = null
        } else edit(t)
        box.current?.focus()
      }),
    [agentId]
  )
  const modeWrap = useRef<HTMLSpanElement>(null)
  // The mode menu closes on Esc or a click anywhere else.
  useEffect(() => {
    if (!modeOpen) return
    const away = (e: MouseEvent) => !modeWrap.current?.contains(e.target as Node) && setModeOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), setModeOpen(false))
    window.addEventListener('mousedown', away)
    window.addEventListener('keydown', esc, true)
    return () => {
      window.removeEventListener('mousedown', away)
      window.removeEventListener('keydown', esc, true)
    }
  }, [modeOpen])

  useEffect(() => {
    drafts.set(agentId, text)
  }, [agentId, text])
  useEffect(() => {
    if (visible) requestAnimationFrame(() => box.current?.focus())
  }, [visible, focusTick])
  // Suggestions come from the same lists as the ⌘K palette and the Files tab.
  useEffect(() => {
    void window.aw.listCommands(agentId).then(setCommands, () => {})
    void window.aw.code.mentionFiles(agentId).then(setFiles, () => setFiles([]))
  }, [agentId])

  // Files on disk are mentioned by their path; pasted pictures and other blobs are saved first.
  const attach = useCallback(
    async (list: File[], context?: Attachment['context']) => {
      for (const f of list) {
        try {
          const onDisk = window.aw.pathOf(f)
          const path = onDisk || (await window.aw.saveAttachment(agentId, f.name, await f.arrayBuffer(), f.type))
          setAttached((cur) => [...cur, { id: `${Date.now()}-${cur.length}`, name: f.name || path.split('/').pop()!, path, preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined, ...(context && { context }) }])
        } catch (err) {
          onError(errText(err))
        }
      }
      box.current?.focus()
    },
    [agentId, onError]
  )

  // Words selected in a reply arrive as a quote card; more can follow, each as its own card.
  useEffect(() => {
    const chat = root.current?.closest('.chat')
    if (!chat) return
    const on = (e: Event) => {
      const d = (e as CustomEvent<string | { text: string; note?: string }>).detail
      const words = String(typeof d === 'object' && d ? d.text : d ?? '').trim()
      if (!words) return
      setQuotes((q) => [...q, { text: words, note: (typeof d === 'object' && d?.note) || '' }])
      box.current?.focus()
    }
    chat.addEventListener('aw-quote', on)
    return () => chat.removeEventListener('aw-quote', on)
    // Heard again when the agent wakes: an asleep agent has no box, but what is quoted meanwhile waits for it.
  }, [asleep])

  // Something picked on the Preview page arrives as one chip (its picture, and the words that describe it) to send with a question about it.
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ agentId: string; text: string; file: File | null; label?: string; view?: ViewInfo; source?: string; jump?: { path: string; from: number; to: number }; handled?: boolean }>).detail
      // The same agent can be open in the side panel and in a grid cell; only the first box takes it.
      if (d.agentId !== agentId || d.handled) return
      d.handled = true
      const context = { text: d.text, label: d.label ?? 'an element', source: d.source, jump: d.jump, view: d.view }
      if (d.file) void attach([d.file], context)
      // The same words twice would only say it twice.
      else setAttached((cur) => (cur.some((a) => a.context?.text === d.text) ? cur : [...cur, { id: `${Date.now()}-${cur.length}`, name: context.label, path: '', context }]))
      box.current?.focus()
    }
    window.addEventListener('aw-context', on)
    return () => window.removeEventListener('aw-context', on)
  }, [agentId, attach])

  // The Code view shows these chips too, and can take one off: it is told what is here and asked to remove by name.
  const chipsRef = useRef<Attachment[]>([])
  chipsRef.current = attached
  const tell = useCallback(() => {
    const chips = chipsRef.current.filter((a) => a.context).map((a) => ({ id: a.id, label: a.name, source: a.context!.source ?? 'Preview', jump: a.context!.jump }))
    window.dispatchEvent(new CustomEvent('aw-context-changed', { detail: { agentId, chips } }))
  }, [agentId])
  useEffect(tell, [attached, tell])
  useEffect(() => {
    const remove = (e: Event) => {
      const d = (e as CustomEvent<{ agentId: string; id: string }>).detail
      if (d.agentId === agentId) setAttached((cur) => cur.filter((a) => a.id !== d.id))
    }
    const ask = (e: Event) => (e as CustomEvent<{ agentId: string }>).detail.agentId === agentId && tell()
    window.addEventListener('aw-context-remove', remove)
    window.addEventListener('aw-context-ask', ask)
    return () => {
      window.removeEventListener('aw-context-remove', remove)
      window.removeEventListener('aw-context-ask', ask)
    }
  }, [agentId, tell])

  // "/co" completes a command or skill and "@fi" a file or folder, wherever the caret is in the message.
  const end = Math.min(caret, text.length)
  const before = text.slice(0, end)
  const slash = /(?:^|\s)\/(\S*)$/.exec(before)
  const mention = /(?:^|\s)@([^\s@]*)$/.exec(before)
  const startOf = (m: RegExpExecArray) => m.index + (/^\s/.test(m[0]) ? 1 : 0)
  const folders = useMemo(() => [...new Set(files.flatMap((f) => f.split('/').slice(0, -1).map((_, i, a) => `${a.slice(0, i + 1).join('/')}/`)))], [files])
  const suggestions = useMemo<Suggestion[]>(() => {
    if (dismissed === before) return []
    // Inserted mid-sentence, a completion needs a space after it unless one is already there.
    const tail = /^\s|^$/.test(text.slice(end)) ? '' : ' '
    if (slash) {
      const q = slash[1]!.toLowerCase()
      const from = startOf(slash)
      // Names that start with what was typed come first, then names containing it, then descriptions.
      const rank = (c: PaletteCommand) => {
        const n = c.name.toLowerCase()
        return n.startsWith(q) ? 0 : n.includes(q) ? 1 : c.description.toLowerCase().includes(q) ? 2 : 3
      }
      return commands
        .map((c) => ({ c, r: rank(c) }))
        .filter((x) => x.r < 3)
        .sort((a, b) => a.r - b.r)
        .slice(0, 40)
        .map(({ c }) => ({ label: `/${c.name}`, hint: c.description, insert: `/${c.name}${c.args ? ' ' : tail}`, from, to: end, tag: SOURCE_TAG[c.source] }))
    }
    if (mention) {
      const q = mention[1]!.toLowerCase()
      const from = startOf(mention)
      return [...folders, ...files]
        .filter((f) => f.toLowerCase().includes(q))
        .sort((a, b) => Number(b.toLowerCase().startsWith(q)) - Number(a.toLowerCase().startsWith(q)))
        .slice(0, 40)
        .map((f) => ({ label: f, hint: '', tag: f.endsWith('/') ? 'folder' : 'file', from, to: end, insert: (/\s/.test(f) ? `@"${f}"` : `@${f}`) + (f.endsWith('/') ? '' : ' ') }))
    }
    return []
  }, [slash?.[1], mention?.[1], commands, files, folders, text, end, dismissed, before])
  // What is in the box now, for a caret that is put back only if nothing was typed since.
  const live = useRef(text)
  live.current = text
  const apply = (s: Suggestion) => {
    const pos = s.from + s.insert.length
    const next = text.slice(0, s.from) + s.insert + text.slice(s.to)
    edit(next, 'edit', pos)
    // A key pressed before this frame has moved the caret itself: putting it back would send the rest of the typing to the wrong place.
    requestAnimationFrame(() => live.current === next && box.current?.setSelectionRange(pos, pos))
  }
  useEffect(() => setAt(0), [suggestions.length, slash?.[1], mention?.[1]])

  const submit = async () => {
    const value = unwrapPasted(text).trim()
    if (!value && attached.length === 0 && quotes.length === 0) return
    noteSent(agentId)
    const mentions = attached.filter((a) => !a.context).map((a) => `@"${a.path}"`).join(' ')
    // What was picked on the Preview page goes ahead of the question, words first and then its picture.
    const picked = pickedMessage(attached.filter((a) => a.context).map((a) => ({ text: `${a.context!.text}${a.path ? `\nPicture of it: @"${a.path}"` : ''}`, view: a.context!.view })))
    // Attached files come first so the message reads "look at these: …".
    // Each quote is followed by what was written about it.
    const asked = quotes.map((q) => [q.text.split('\n').map((l) => `> ${l}`.trimEnd()).join('\n'), q.note.trim()].filter(Boolean).join('\n\n')).join('\n\n')
    const body = picked ? [mentions, picked, value].filter(Boolean).join('\n\n') : mentions ? `${mentions}${value ? `\n${value}` : ''}` : value
    const full = asked ? [asked, body].filter(Boolean).join('\n\n') : body
    // /help is a screen of the program's terminal that leaves nothing in the conversation, so the chat answers it itself (and sends nothing to the terminal).
    if (/^\/help$/i.test(value) && !mentions && !asked && !picked) {
      setHelp(true)
      setText('')
      undo.current.reset({ text: '', caret: 0 })
      return
    }
    try {
      await onSend(full)
      if (value) sent.current.unshift(value)
      setWalk(fresh)
      setText('')
      undo.current.reset({ text: '', caret: 0 })
      setQuotes([])
      for (const a of lastSent.current?.attached ?? []) if (a.preview) URL.revokeObjectURL(a.preview)
      lastSent.current = { value, attached, quotes }
      setAttached([])
    } catch {
      /* the error is shown above the composer; the text stays for another try */
    }
  }

  if (asleep)
    return (
      <div className="composer asleep" ref={root}>
        {latest}
        <span>
          {agentName} is asleep.
          {quotes.length > 0 && ` ${quotes.length} quote${quotes.length === 1 ? '' : 's'} waiting.`}
          {attached.some((a) => a.context) && ` ${attached.filter((a) => a.context).length} picked item${attached.filter((a) => a.context).length === 1 ? '' : 's'} waiting.`}
        </span>
        <button className="primary" onClick={onWake}>
          Wake {agentName}
        </button>
      </div>
    )

  return (
    <div
      ref={root}
      className={`composer ${over ? 'over' : ''} ${shell ? 'is-shell' : ''}`}
      onDragOver={(e) => (e.preventDefault(), setOver(true))}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        e.stopPropagation()
        setOver(false)
        void attach([...e.dataTransfer.files])
      }}
    >
      {latest}
      {help && <HelpCard commands={commands} onClose={() => setHelp(false)} onPick={(name) => { setHelp(false); setText(`/${name} `); requestAnimationFrame(() => box.current?.focus()) }} />}
      {suggestions.length > 0 && (
        <ul className="suggest" role="listbox" aria-label="Suggestions">
          {suggestions.map((s, i) => (
            <li key={s.label} ref={i === at ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined} role="option" aria-selected={i === at} onMouseDown={(e) => (e.preventDefault(), apply(s), box.current?.focus())} onMouseEnter={() => setAt(i)}>
              <b>{s.label}</b>
              {s.hint && <span className="sg-desc">{s.hint}</span>}
              {s.tag && <i className={`tag tag-${s.tag}`}>{s.tag}</i>}
            </li>
          ))}
        </ul>
      )}
      {(() => {
        const a = attached.find((x) => x.id === viewing)
        if (!a?.preview) return null
        // An edited picture is saved as a new file and replaces the attached one, so the agent reads the marked-up version.
        const save = async (png: Blob) => {
          const stem = a.name.replace(/\.[^.]+$/, '') || 'picture'
          const path = await window.aw.saveAttachment(agentId, `${stem}.png`, await png.arrayBuffer(), 'image/png')
          URL.revokeObjectURL(a.preview!)
          setAttached((cur) => cur.map((x) => (x.id === a.id ? { ...x, path, name: `${stem}.png`, preview: URL.createObjectURL(png) } : x)))
        }
        return <AttachmentViewer src={a.preview} name={a.name} onSave={save} onClose={() => setViewing(null)} />
      })()}
      {attached.length > 0 && (
        <ul className="attached" aria-label="Attached files">
          {attached.map((a) => (
            <li key={a.id} className={a.context ? 'chip-context' : undefined} title={a.context?.text} data-reveal={a.context ? undefined : a.path}>
              {a.context && <span className="chip-from">{a.context.source ?? 'Preview'}</span>}
              {a.context?.view && <span className="chip-view" title={`Seen at ${a.context.view.label} ${a.context.view.w}×${a.context.view.h}`}>{a.context.view.label}</span>}
              {a.preview ? (
                <button className="chip-img" onClick={() => setViewing(a.id)} aria-label={`Preview ${a.name}`}>
                  <img src={a.preview} alt="" />
                </button>
              ) : (
                <span className="chip-file" aria-hidden="true" />
              )}
              <span className="chip-name" title={a.context ? undefined : a.path}>
                {a.context?.label ?? a.name}
              </span>
              <button className="chip-x" aria-label={`Remove ${a.name}`} title="Take this off the message" onClick={() => setAttached((cur) => cur.filter((x) => x.id !== a.id))} />
            </li>
          ))}
        </ul>
      )}
      <div className="cbox">
        {quotes.length > 0 && (
          <ul className="quote-cards" aria-label="Quoted from the conversation">
            {quotes.map((q, i) => {
              const long = q.text.split('\n').length > 3 || q.text.length > 150
              const toggle = () => setQuotes((cur) => cur.map((x, j) => (j === i ? { ...x, open: !x.open } : x)))
              return (
                <li key={i} className="qa">
                  <div className="qa-label">
                    <QuoteMark />
                    Quote
                    <button className="chip-x" aria-label="Remove this quote" title="Take this quote off the message" onClick={() => setQuotes((cur) => cur.filter((_, j) => j !== i))} />
                  </div>
                  <blockquote className={`qa-q ${long && !q.open ? 'clamp' : ''}`} onClick={() => long && toggle()} title={long ? (q.open ? 'Fold' : 'Show all') : undefined}>
                    <span className="qt">{q.text}</span>
                  </blockquote>
                  {long && (
                    <button className="qa-more" onClick={toggle}>
                      {q.open ? 'Show less' : 'Show more'}
                    </button>
                  )}
                  <textarea
                    className="qa-input"
                    rows={1}
                    value={q.note}
                    onChange={(e) => setQuotes((cur) => cur.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) (e.preventDefault(), box.current?.focus())
                    }}
                    placeholder="What about this?"
                    aria-label="What to do about this quote"
                  ></textarea>
                </li>
              )
            })}
          </ul>
        )}
        {walkAt >= 0 && (
          <div className="hist-hint" role="status">
            <b>↑ history {walkAt + 1} of {sent.current.length}</b>
            <span>your draft is kept</span>
            <span>↓ newer · Esc back to my draft</span>
          </div>
        )}
        {shell && <span className="shell-badge" title="Runs this command directly, without Claude interpreting it. Claude then sees the output.">shell</span>}
        <div className="composer-input">
          <MessageEditor
            ref={box}
            value={text}
            placeholder={blocked ? `${agentName} is waiting for you above` : busy ? `${agentName} is working… your message goes in next` : `Message ${agentName}  ·  / commands and skills  ·  @ files`}
            label={`Message ${agentName}`}
            title={`${keysOf('send')} sends · ${keysOf('newline')} new line · ${keysOf('history')} earlier messages · ${keysOf('search-sent')} search them`}
            onChange={(next, how, at) => {
              search.current = null
              edit(next, how, at)
            }}
            onSelect={setCaret}
            onPaste={(e) => {
              // Text copied with <pasted_content> markers goes in without them.
              const pasted = e.clipboardData?.getData('text/plain') ?? ''
              if (pasted !== unwrapPasted(pasted)) {
                e.preventDefault()
                box.current?.insertText(unwrapPasted(pasted).replace(/\n$/, ''))
                return
              }
              const files = [...(e.clipboardData?.files ?? [])]
              if (files.length) (e.preventDefault(), void attach(files))
            }}
            onKeyDown={(e) => {
            // With the list of completions open, Esc closes it; the next Esc is the one that stops the agent.
            if (e.key === 'Escape' && suggestions.length > 0) return void (e.preventDefault(), e.stopPropagation(), setDismissed(before))
            const key = e.key.toLowerCase()
            if ((e.metaKey || e.ctrlKey) && !e.altKey && (key === 'z' || (key === 'y' && e.ctrlKey))) {
              e.preventDefault()
              step(key === 'y' || e.shiftKey)
              return
            }
            // Enter on a command that is already typed in full sends it, instead of completing it to itself.
            const complete = suggestions.length > 0 && suggestions[at]!.insert.trim() !== text.trim()
            if (suggestions.length) {
              if (e.key === 'ArrowDown') (e.preventDefault(), setAt((i) => Math.min(suggestions.length - 1, i + 1)))
              else if (e.key === 'ArrowUp') (e.preventDefault(), setAt((i) => Math.max(0, i - 1)))
              else if (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey && (slash || mention) && complete)) (e.preventDefault(), apply(suggestions[at]!))
              if (['ArrowDown', 'ArrowUp', 'Tab'].includes(e.key) || (e.key === 'Enter' && !e.shiftKey && (slash || mention) && complete)) return
            }
            if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
              e.preventDefault()
              void submit()
            } else if (e.key === 'Tab' && e.shiftKey) (e.preventDefault(), void window.aw.chatCycleMode(agentId).catch((err) => onError(errText(err))))
            else if (e.key === 'r' && e.ctrlKey && sent.current.length) {
              e.preventDefault()
              search.current ??= text.trim().toLowerCase()
              const at = sent.current.findIndex((m, i) => i > walk.current.index && m.toLowerCase().includes(search.current!))
              if (at >= 0) (setWalk({ index: at, draft: walk.current.index < 0 ? text : walk.current.draft }), edit(sent.current[at]!))
            } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey) {
              const el = box.current!
              const step = e.key === 'ArrowUp' ? (onFirstLine(text, el.selectionStart) ? older(walk.current, sent.current, text) : null) : onLastLine(text, el.selectionEnd) ? newer(walk.current, sent.current) : null
              if (!step) return
              e.preventDefault()
              setWalk(step.recall)
              // Going back puts the caret at the start so ↑ goes on; coming forward puts it at the end so ↓ does.
              const caret = e.key === 'ArrowUp' ? 0 : step.text.length
              edit(step.text, 'edit', caret)
              requestAnimationFrame(() => box.current?.setSelectionRange(caret, caret))
            } else if (e.key === 'Escape' && walk.current.index >= 0) {
              // Esc while looking at an older message brings the draft back, before it is taken to mean "stop the agent".
              const r = back(walk.current)!
              e.preventDefault()
              e.stopPropagation()
              setWalk(r.recall)
              edit(r.text)
            }
          }}
        />
        </div>
        <div className="cbar">
          <input ref={pick} type="file" multiple hidden onChange={(e) => (void attach([...(e.target.files ?? [])]), (e.target.value = ''))} />
          <button className="cb-icon" onClick={() => pick.current?.click()} aria-label="Attach" title="Attach pictures or files (or paste, or drop them here)">
            <PixelIcon name="plus" />
          </button>
        <span className="menu-wrap cb-anchor" ref={modeWrap}>
          <button
            className="mode-chip"
            style={{ color: cssColor(modeInfo(mode).color) }}
            onClick={() => setModeOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={modeOpen}
            title={`Permission mode: how much this agent may do without asking. ${keysOf('cycle-mode')} moves to the next one.`}
          >
            {switching ? 'Switching…' : modeInfo(mode).label}
          </button>
          {modeOpen && (
            <div className="pop-menu mode-menu" role="menu" aria-label="Permission mode">
              {(info?.modes?.filter((m) => !/bypass|skip/.test(m.id) || info.relaunch?.includes(m.id)) ?? PICKABLE_MODES).map((m) => (
                <button
                  key={m.id}
                  role="menuitemradio"
                  aria-checked={(mode ?? 'default') === m.id}
                  onClick={() => {
                    setModeOpen(false)
                    if ((mode ?? 'default') === m.id) return
                    setSwitching(true)
                    void window.aw
                      .setMode(agentId, m.id)
                      .catch((err) => onError(errText(err)))
                      .finally(() => setSwitching(false))
                  }}
                >
                  <span className="mode-dot" style={{ background: cssColor(m.color) }} />
                  <span className="mode-name">
                    {m.label}
                    {(mode ?? 'default') === m.id ? ' ✓' : ''}
                  </span>
                  <span className="mode-blurb">{m.blurb}</span>
                </button>
              ))}
            </div>
          )}
        </span>
          {info && <ModelChip info={info} actions={actions} />}
          <span className="cb-spacer" />
          {info && <UsageRing info={info} limits={limits} actions={actions} />}
          {info && <MoreMenu info={info} actions={actions} />}
          {busy && text.trim() && (
            <button
              className="cb-chip"
              onClick={() => {
                // Interrupt the current step, give Claude a moment to stop, then send.
                onStopping(true)
                onStop()
                setTimeout(() => void submit(), 700)
              }}
              title="Interrupt what it is doing and send this now"
            >
              Send now
            </button>
          )}
          {busy ? (
            <button className="cb-icon cb-stop" onClick={() => (onStopping(true), onStop())} disabled={stopping} aria-label="Stop" title={`Interrupt (${keysOf('stop')})`}>
              <PixelIcon name="stop" />
            </button>
          ) : (
            <button className="cb-icon cb-send" onClick={() => void submit()} disabled={!text.trim() && attached.length === 0 && quotes.length === 0} aria-label="Send" title={`Send (${keysOf('send')}) · ${keysOf('newline')} new line · ${keysOf('cycle-mode')} changes mode`}>
              <PixelIcon name="send" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
