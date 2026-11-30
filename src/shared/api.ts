import type { DownloadInfo } from './downloads'
import type { TidyPlan } from './todoCleanup'
import type { BetaState, InstallState, UpdateChannel, UpdateRel } from './updateInstall'
import type { ShareDay } from './attribution'
import type { Storage } from './storage'
import type { Overview, TokensReport, UsageReport, WeekReport } from './ledger'
import type { TokenMix } from './tokenMix'
import type { ChatItem, SubagentInfo } from './chat'
import type { Run } from './runs'
import type { HandoffKind } from './handoff'
import type { Role } from './roles'
import type { UsageLimits } from './usage'
import type { LibraryCandidate, LibraryItem, LibraryKind, LibraryPreview, PlaybookRule, SkillPlaces, SkillUse, Summary as LibraryStats, Use as LibraryUse } from './library'
import type { LabelColor, TodoBoard, TodoStatus } from './todos'
import type { AccountInfo, Prefs, TerminalMenu, AgentEvent, AgentMessage, AgentOptions, AgentProfile, AgentRecord, AgentStats, Decision, LimitWindow, PermissionRequest, ProviderId, ProviderInfo, QuestionAnswer, RemoteState, HireLeftover } from './types'

export type RemoveResult = { ok: true } | { ok: false; dirty: string }
export type ChangeStatus = 'added' | 'modified' | 'deleted'
/** The recorded runs, what each cost, and which have commands nobody has approved. `version` changes when they do. */
export type WorkflowSummary = { version: string; runs: Run[]; open: number; /** What each run cost, by run id, from the ledger. */ spend: Record<string, import('./runStats').RunSpend>; /** The runs whose workflow file has checks the person has not approved the commands of. */ unapproved: string[] }

export interface Changes {
  base: string
  branch: string | null
  files: { path: string; status: ChangeStatus }[]
  /** Set when the stored base leaves far more files changed than the branch the repo's checkout is on would: that branch, and how many files differ from it. */
  hint?: { branch: string; files: number } | null
}
/** What is not committed in an agent's worktree: ready to commit, edited since (a file can be in both), and new. */
export interface WorktreeStatus {
  staged: { path: string; status: ChangeStatus }[]
  changed: { path: string; status: ChangeStatus }[]
  untracked: { path: string; status: ChangeStatus }[]
}
export interface CommitInfo {
  hash: string
  short: string
  subject: string
  author: string
  /** Milliseconds. */
  at: number
  files: number
  added: number
  deleted: number
  /** The commit the worktree is on. */
  head: boolean
  /** Not pushed to the branch's upstream yet (said only for a branch that has one). */
  local: boolean
}
export interface CommitPage {
  commits: CommitInfo[]
  total: number
  more: boolean
  /** For an agent working in the folder itself: when it was hired and how many of the commits came after. */
  sinceHire?: { at: number; count: number }
}
export interface CommitDetail {
  subject: string
  body: string
  author: string
  at: number
  files: { path: string; status: ChangeStatus }[]
}
export interface Branch {
  name: string
  kind: 'local' | 'remote'
  checkedOut: boolean
}
/** A repo's branches to pick a base from, and the one in use (the checkout's own, for a repo not yet hired into). */
export interface BranchList {
  current: string
  branches: Branch[]
  /** A repository with no commits yet: nothing to branch from, so an agent hired there works in the folder itself. */
  unborn?: boolean
}

export interface PaletteCommand {
  name: string
  description: string
  source: 'built-in' | 'project skill' | 'project command' | 'your skill' | 'your command' | 'plugin skill' | 'plugin command'
  args: boolean
}

export interface PastSession {
  id: string
  title: string
  updated: number
  bytes: number
  /** An agent in this app already runs it. */
  inUse: boolean
  agentId?: string
  agentName?: string
}

export interface ToolsInfo {
  mcp: { name: string; target: string; health: 'ok' | 'attention' | 'failed'; status: string }[]
  plugins: { id: string; version: string; scope: string; enabled: boolean }[]
}

/** The word on a project's chip: git, how many repositories it holds when it is not one itself, or no git. */
export const gitTag = (w: { git: boolean; repos: number }) => (w.git ? 'git' : w.repos > 0 ? `${w.repos} repo${w.repos === 1 ? '' : 's'}` : 'no git')

export interface WorkspaceInfo {
  path: string
  name: string
  exists: boolean
  /** Git is optional: agents in a git folder get their own branch and worktree, others share the folder. */
  git: boolean
  /** How many repositories sit directly inside a folder that is not one itself. */
  repos: number
  agents: number
  /** Remembered because an agent has worked here (as opposed to just being open right now). */
  saved: boolean
}
export interface Workspaces {
  /** The folder to open in: the one used last, if it is still there. */
  active: string | null
  items: WorkspaceInfo[]
}

/** A site in the Preview's shared session, with the cookies it holds. */
export type PreviewSite = { host: string; cookies: number }
export type PreviewSites = { current: PreviewSite | null; others: PreviewSite[] }

/** An agent's browser tool at work on its Preview page: how many are connected and the command that ran last. */
export type BrowserActivity = { agentId: string; connections: number; method?: string; at: number; /** What the agent is doing, in the words of the tab: a pill (CLICKING) and what it is done to. */ action?: { pill: string; target?: string; refused?: boolean }; /** The size the agent set on the page; null when it put it back. */ size?: { w: number; h: number; label: string } | null }

export interface DevServer {
  port: number
  url: string
  /** Something is accepting connections on it right now. */
  alive: boolean
}

export interface CodeApi {
  changes(agentId: string): Promise<Changes>
  /** The repo's branches, and the base this agent has now. */
  branches(agentId: string): Promise<BranchList>
  /** Compare this agent's work with, and land it on, another branch. Git and the worktree are not touched. */
  setBase(agentId: string, base: string): Promise<void>
  diff(agentId: string, path: string): Promise<{ original: string; current: string }>
  files(agentId: string): Promise<string[]>
  /** The files the message box offers when you type @: the folder's files, or none for an agent in a folder that is not a repository (not an error). */
  mentionFiles(agentId: string): Promise<string[]>
  read(agentId: string, path: string): Promise<string>
  write(agentId: string, path: string, content: string): Promise<void>
  commit(agentId: string, message: string, repo?: string): Promise<void>
  discard(agentId: string, path: string, repo?: string): Promise<void>
  /** What is uncommitted: staged, edited and new files. */
  status(agentId: string, repo?: string): Promise<WorktreeStatus>
  stage(agentId: string, paths: string[], repo?: string): Promise<void>
  unstage(agentId: string, paths: string[], repo?: string): Promise<void>
  /** Commits what is staged and nothing else. */
  commitStaged(agentId: string, message: string, repo?: string): Promise<void>
  /** An uncommitted file: the last commit's version and the worktree's. */
  dirtyDiff(agentId: string, path: string, repo?: string): Promise<{ original: string; current: string }>
  /** Where an agent that has no branch of its own works: whether the folder is a git repository, and the branch it is on. */
  place(agentId: string): Promise<{ git: boolean; branch: string }>
  /** The repositories directly inside the folder when it is not one itself (a workspace of several projects). The `repo` argument of the calls below names one of them. */
  repos(agentId: string): Promise<{ name: string; branch: string; dirty: number }[]>
  /** The branch's commits, newest first: those since its base ("branch") or all of them; for an agent in the folder itself, those since it was hired. */
  log(agentId: string, o: { scope: 'branch' | 'all'; search?: string; limit?: number; skip?: number }, repo?: string): Promise<CommitPage>
  commitDetail(agentId: string, hash: string, repo?: string): Promise<CommitDetail>
  commitDiff(agentId: string, hash: string, path: string, repo?: string): Promise<{ original: string; current: string }>
  /** Merges the agent's branch into its base branch in the user's checkout; returns the base branch name. */
  merge(agentId: string): Promise<string>
  /** Pushes the branch and opens a pull request; returns the PR URL. */
  pr(agentId: string): Promise<string>
}

export interface AwApi {
  /** Absolute path of a file dropped into the window ('' if it is not on disk). */
  pathOf(file: File): string
  pickFolder(): Promise<string | null>
  getWorkspaces(): Promise<Workspaces>
  activateWorkspace(path: string): Promise<Workspaces>
  forgetWorkspace(path: string): Promise<Workspaces>
  /** A project whose folder is gone: off the list, with the agents that worked in it. */
  removeMissingProject(path: string): Promise<Workspaces>
  /** Another window onto the same agents; it starts on the project picker. */
  newWindow(): Promise<void>
  listAgents(): Promise<AgentRecord[]>
  /** `base` starts the agent's branch from, and lands it on, another branch than the one the folder is on. */
  /** `leftover` says what to do when an earlier agent left a branch or folder under the name: delete it and start fresh, or carry on from it. */
  addAgent(folder: string, options?: AgentOptions, name?: string, base?: string, leftover?: 'replace' | 'reuse'): Promise<AgentRecord>
  /** Reload this window (the page cannot do it itself: its navigation is locked). */
  reloadWindow(): Promise<void>
  /** What an earlier agent left under this name in the folder (null when nothing, or when the hire makes no branch). */
  hireLeftover(folder: string, name: string, inPlace?: boolean): Promise<HireLeftover | null>
  repoBranches(folder: string): Promise<BranchList>
  /** Relaunch the agent's session with a different model or effort (between turns only). */
  reconfigure(agentId: string, change: Pick<AgentOptions, 'model' | 'effort'>): Promise<void>
  /** What the profile card shows for an agent: counted from its conversation, its branch and its work clock. */
  profile(agentId: string): Promise<AgentProfile>
  /** Shows the system's Copy / Paste menu for a terminal; resolves to the text to paste, or null. */
  terminalMenu(selected: string): Promise<string | null>
  /** The week starting at `start` (Monday 00:00), from the history the app keeps of its agents' work and spending. */
  weekReport(start: number): Promise<WeekReport>
  /** Spending per day over the last `days` days. */
  /** Tokens used per day, for the programs that report tokens instead of a price. */
  tokensReport(days: number): Promise<TokensReport>
  usageReport(days: number): Promise<UsageReport>
  overview(days: number): Promise<Overview>
  /** Where every token of the last `days` days went, by program, account, agent, project and model. */
  tokenMix(days: number, account?: string): Promise<TokenMix>
  /** How much of each account's allowance this app used, by day of a month (month is 0 to 11). */
  shareReport(year: number, month: number, kind: 'five_hour' | 'weekly'): Promise<{ days: ShareDay[] }>
  /** The last measured storage of the workspaces and of the app's folder; `active` is the project this window is on. */
  storageReport(): Promise<{ at: number | null; measuring: boolean; workspaces: Storage[]; data: Storage | null; active: string | null }>
  /** Starts measuring again in the background; `onStorage` says when something new is ready. */
  measureStorage(): Promise<void>
  onStorage(cb: () => void): () => void
  /** What an agent's subagents have done so far. */
  subagents(agentId: string): Promise<SubagentInfo[]>
  /** One subagent's own conversation: what it thought and said, each call and what it returned. */
  subagentChat(agentId: string, subagentId: string): Promise<ChatItem[]>
  /** Give a running agent another job (null: none) and relaunch it on the same conversation. */
  setRole(agentId: string, role: Role | null): Promise<AgentOptions>
  /** Starts the agent's program again on the same session; what it was running stops. */
  restartAgent(id: string): Promise<void>
  /** Renames the agent (unique, plain characters); resolves to the cleaned name. */
  renameAgent(id: string, name: string): Promise<string>
  setGroup(id: string, group: string): Promise<void>
  /** Ask another agent (or a fresh read-only reviewer, with 'new') to review this agent's branch. Resolves to the new reviewer, if one was hired. */
  /** Hand an agent's branch to another agent (or a new one of either provider) to review, continue from, or answer a question about; gives the new agent when one was hired. */
  sendHandoff(fromId: string, to: { agent: string } | { hire: ProviderId }, kind: HandoffKind, note: string): Promise<AgentRecord | null>
  requestReview(authorId: string, reviewer: string): Promise<AgentRecord | null>
  /** A second agent that continues a copy of this one's conversation, in its own worktree branched from this one's. */
  /** A second agent that continues a copy of this conversation, optionally on another model. */
  cloneAgent(id: string, model?: string): Promise<AgentRecord>
  /** Earlier Claude conversations in this folder (and worktrees of it), newest first. */
  listHistory(folder: string): Promise<PastSession[]>
  /** Every provider the app knows, with whether it is ready on this machine. */
  listProviders(): Promise<ProviderInfo[]>
  /** Which git the app and its agents use: the computer's own, or the one bundled with the app; null when there is neither. */
  gitInfo(): Promise<{ source: 'system' | 'bundled'; bin: string; version?: string } | null>
  /** A shell in the home folder with the provider's own program started, so the user can sign in; gives its terminal id. */
  openSignIn(provider: ProviderId, account?: string): Promise<string>
  /** Runs the installer of a program that was not found in a terminal (its id is returned, and `onPtyExit` says when it ended). */
  installProvider(provider: ProviderId): Promise<string>
  /** Claude accounts: this computer's own login first (id ''), then the ones added. */
  listAccounts(): Promise<AccountInfo[]>
  /** How many logins (a program's own and each account) are waiting for a sign-in. */
  accountsNeedingSignIn(): Promise<number>
  /** Makes the account's folder; returns its id. Sign-in follows with openSignIn. */
  addAccount(provider: ProviderId, name: string): Promise<string>
  removeAccount(id: string): Promise<Prefs>
  /** Gives an account another label; nothing else about it changes. */
  /** `provider` names the program when the account is its own login on this computer (an empty id). */
  renameAccount(id: string, name: string, provider: ProviderId): Promise<Prefs>
  /** Moves an agent to another account ('' for this computer's own login); a running one restarts on it and keeps its conversation. */
  setAccount(agentId: string, account: string): Promise<void>
  /** Every agent as "switch all agents to an account" sees it: which program, which account, running or asleep, and what it is doing. */
  accountAgents(): Promise<import('./switchPlan').SwitchAgent[]>
  /** Moves every agent that can change account to `account`. With `stopWorking`, the agents mid-turn are stopped first and told to continue after the move; without it only the idle ones move. Says what happened to each. */
  /** `ids` limits it to those agents (one already on the account is restarted on it); without it every agent not on the account moves. */
  switchAllAgents(account: string, stopWorking: boolean, ids?: string[]): Promise<import('./switchPlan').SwitchResult[]>
  /** Asks the run in progress to start no more agents: those running finish, the rest stay as they were. */
  stopSwitch(): Promise<void>
  /** Progress of a switch-all run, one agent at a time. */
  onAccountsSwitch(cb: (r: import('./switchPlan').SwitchResult) => void): () => void
  /** Continue that conversation as a new agent. */
  resumeSession(folder: string, sessionId: string): Promise<AgentRecord>
  /** MCP servers and plugins available to this agent (runs `claude mcp list`, which health-checks each server: slow). */
  listTools(agentId: string): Promise<ToolsInfo>
  manageTools(agentId: string, action: import('./types').ManageAction): Promise<string>
  wakeAgent(id: string): Promise<void>
  /** Stop the agent's program on demand (Wake starts it again); refused, with the reason, while something depends on it. */
  sleepAgent(id: string): Promise<void>
  removeAgent(id: string, mode?: 'discard' | 'keep-worktree'): Promise<RemoveResult>
  /** A shell in the project folder for a grid cell; its id starts with `term:` and works with the pty calls below. */
  openShell(folder: string): Promise<string>
  closeShell(id: string): void
  listShells(): Promise<string[]>
  /** Is anything accepting connections on this local port? */
  probePort(port: number): Promise<boolean>
  /** For each shell: what is running in front now, and what the shell itself was called when it first showed its prompt. */
  shellProcesses(): Promise<Record<string, { front: string; idle: string }>>
  ptyWrite(id: string, data: string): void
  ptyResize(id: string, cols: number, rows: number): void
  // `end` is the stream offset after the returned text, so live chunks already in it can be skipped.
  ptyBuffer(id: string): Promise<{ text: string; end: number }>
  decide(requestId: string, d: Decision): void
  answerTrust(agentId: string, trust: boolean): void
  onAgentEvent(cb: (e: AgentEvent) => void): () => void
  onPtyData(cb: (id: string, data: string, end: number) => void): () => void
  onPtyExit(cb: (id: string) => void): () => void
  onPermission(cb: (r: PermissionRequest) => void): () => void
  onPermissionSettled(cb: (id: string) => void): () => void
  /** Claude's "trust this folder?" menu opened (path) or closed (null) in an agent's terminal. */
  onTrustPrompt(cb: (agentId: string, path: string | null) => void): () => void
  onAgentMessage(cb: (m: AgentMessage) => void): () => void
  onAgentStats(cb: (agentId: string, s: AgentStats) => void): () => void
  /** The subscription's 5-hour and weekly usage, as last reported by any agent. */
  /** The conversation so far (from Claude's saved transcript) and later additions to it. */
  chatGet(agentId: string): Promise<{ sessionId: string; items: ChatItem[]; loading: boolean; more: boolean; bytes: number }>
  /** The next older part of the conversation, to put in front of the items held; `more` says whether the file holds yet earlier ones. */
  chatEarlier(agentId: string): Promise<{ items: ChatItem[]; more: boolean }>
  /** A project's todo board changed (by the person or an agent): read it again with todos.get. */
  onTodosChanged(cb: (workspace: string) => void): () => void
  /** How far the titles of a board have been read for a tidy. */
  onTidyProgress(cb: (p: { folder: string; done: number; total: number }) => void): () => void
  /** The notes window asked an agent about a task, or gave it one: this window (of the agent's project) sends the message. */
  onNotesAsk(cb: (a: { agentId: string; message: string }) => void): () => void
  /** The notes of a project, kept as Markdown files, shown in a window that stays above every other. */
  notes: {
    context(): Promise<{ folder: string | null; projects: { path: string; name: string }[] }>
    list(folder: string): Promise<{ id: string; title: string; updatedAt: number }[]>
    read(folder: string, id: string): Promise<string>
    write(folder: string, id: string, text: string): Promise<void>
    create(folder: string): Promise<string>
    remove(folder: string, id: string): Promise<void>
    /** Makes tasks from the lines of a note (all, or the lines given); the note comes back marked with their numbers. */
    tasks(folder: string, id: string, only?: number[]): Promise<{ text: string; made: { line: number; id: string }[] }>
    agents(folder: string): Promise<{ id: string; name: string; provider: string }[]>
    ask(folder: string, todoId: string, agentId: string, mode: 'ask' | 'work', words: string): Promise<void>
    /** Widens the window by `extra` pixels for a panel beside the note (0 gives the room back); which side the panel is on. */
    /** Whether the key that shows the window from anywhere could be taken (another app may have it). */
    shortcut(): Promise<boolean>
    side(extra: number): Promise<'left' | 'right' | null>
    toggle(): Promise<void>
    hide(): Promise<void>
    pin(on: boolean): Promise<boolean>
    pinned(): Promise<boolean>
  }
  /** An agent has a new entry in the library's log (read it again with library.uses). */
  onLibraryUse(cb: (agentId: string, how: string, item: string) => void): () => void
  /** A skill's size has been measured. */
  onLibrarySizes(cb: () => void): () => void
  /** A line the skills CLI printed while installing. */
  onLibraryInstallLog(cb: (line: string) => void): () => void
  /** An agent opened a page in a browser: the app shows it in that agent's Preview tab. `path` is the file, as found on this computer. */
  onOpenPage(cb: (agentId: string, path: string) => void): () => void
  onChatItems(cb: (agentId: string, sessionId: string, items: ChatItem[]) => void): () => void
  /** Whether an agent's branch is ready to land on its base branch. */
  /** `readOnly` only reads: it starts no audit and runs no check, which the chat band (asking every few seconds) must not do. */
  finishStatus(agentId: string, o?: { readOnly?: boolean }): Promise<{ branch: string; base: string; ahead: number; uncommitted: number; baseReady: boolean; conflicts: string[]; /** The branch shares no history with its base: nothing to count, nothing to merge. */ unrelated: boolean; /** Where the plan stands and what the audit found; null when workflows or the merge gate are off. */ merge: import('./mergeCheck').MergeCheck | null }>
  /** For a branch that shares no history with its base: its own commits (by what they change, oldest first), how many the base already has, and why it cannot be moved yet if so. */
  finishMovePlan(agentId: string): Promise<{ branch: string; base: string; mine: { sha: string; subject: string }[]; already: number; blocked?: { kind: 'working' | 'uncommitted'; count?: number } }>
  /** Starts the branch at its base and replays the chosen commits (none: start over), keeping a backup branch; a commit that does not apply puts everything back and is named. */
  finishMove(agentId: string, pick: string[]): Promise<{ ok: true; moved: number; backup: string; head: string } | { ok: false; kind: 'working' | 'uncommitted' | 'conflict' | 'branch' | 'error'; message: string; sha?: string; subject?: string; files?: string[]; count?: number }>
  /** Puts the branch back to the backup of a move, while nothing has happened on it since. */
  finishMoveUndo(agentId: string, backup: string, head: string): Promise<{ ok: boolean; message?: string }>
  /** Run the audit of the branch again (after one failed). */
  finishAudit(agentId: string): Promise<void>
  /** The merges into the base branch that git held for want of the person's say, by agent, until they land or the person says not yet. */
  landingHolds(): Promise<LandingHold[]>
  /** The person allows the held branch of this agent to land anyway; the agent's next try goes through. */
  landingAllow(agentId: string): Promise<void>
  /** The person says not yet: the band is put away and the marker on the run's track stays. */
  landingDecline(agentId: string): Promise<void>
  /** The person opens the band again from the marker. */
  landingReopen(agentId: string): Promise<void>
  /** The person has seen these findings (by position) of the audit of the branch as it is now. */
  finishSeen(agentId: string, which: number[]): Promise<void>
  /** These out-of-scope findings (by position) belong in the plan: later audits are told, and they count as seen. */
  finishAddToPlan(agentId: string, which: number[]): Promise<void>
  /** The person sets the audit aside: not followed, by their choice, and nothing it found or has not yet found holds landing. */
  finishAside(agentId: string): Promise<void>
  /** The person takes that back. */
  finishUndoAside(agentId: string): Promise<void>
  /** Merge (or squash) the branch into the base branch; with `cleanup` the agent, its worktree and branch go too. */
  finishRun(agentId: string, o: { squash: boolean; message: string; cleanup: boolean; /** Land although the merge gate holds it back; the choice is recorded. */ anyway?: boolean }): Promise<{ base: string; removed: boolean }>
  /** Notes saved for this agent's project, newest first (shared by every agent in it). */
  /** True when the app was started with AW_PERF=1: the page then reports its long tasks. */
  perfEnabled(): Promise<boolean>
  perfLog(entry: object): void
  memoryList(agentId: string): Promise<{ id: string; text: string; by: string; at: number }[]>
  memoryAdd(agentId: string, text: string): Promise<{ id: string; text: string; by: string; at: number }>
  memoryForget(agentId: string, entryId: string): Promise<void>
  /** Which of these paths (as an agent wrote them) are real files, with what kind each is. */
  fileInfo(agentId: string, paths: string[]): Promise<(import('./files').FileInfo | null)[]>
  /** The system menu with Reveal in Finder for a file or folder (a path as the page shows it; relative to the agent's folder when an agent is named); false when it is not there. */
  revealMenu(agentId: string, path: string): Promise<boolean>
  /** Shows a file or folder in Finder at once. */
  revealShow(agentId: string, path: string): Promise<boolean>
  fileRead(agentId: string, path: string): Promise<{ info: import('./files').FileInfo; text: string; truncated: boolean }>
  fileUrl(agentId: string, path: string): Promise<{ info: import('./files').FileInfo; url: string }>
  /** Where the Office viewer page is served, and the bytes of a Word, Excel, PowerPoint or CSV file for it (30 MB at most). */
  officeUrl(): Promise<string>
  fileBytes(agentId: string, path: string): Promise<{ info: import('./files').FileInfo; bytes: Uint8Array }>
  fileImage(agentId: string, path: string): Promise<{ info: import('./files').FileInfo; src: string }>
  /** Open a file with the program this machine uses for that type; resolves to an error message, or '' when it opened. */
  openFileExternal(agentId: string, path: string): Promise<string>
  /** The last few lines each of these agents' terminals shows. */
  peek(agentIds: string[]): Promise<Record<string, string[]>>
  /** Write a short record of this conversation to the notes folder and show it; returns the file. */
  saveNotes(agentId: string): Promise<string>
  /** Ask the main process to say again what is waiting on the user (after this window reloaded). */
  resync(): Promise<void>
  updateState(): Promise<{ state: 'off' | 'checking' | 'none' | 'available' | 'ready' | 'error'; detail?: string; latest?: string; url?: string; tag?: string; rel?: UpdateRel; current?: string; install?: InstallState; beta?: BetaState }>
  /** The version running, and the notes of it from the changelog that came with the app (null when this build has none for it). */
  appInfo(): Promise<{ version: string; notes: import('./changelog').ReleaseNotes | null }>
  /** Unsigned Mac build: download the newer release, stop it, or replace the app with it and restart. */
  downloadUpdate(channel?: UpdateChannel): Promise<void>
  cancelUpdateDownload(channel?: UpdateChannel): Promise<void>
  installUpdate(channel?: UpdateChannel): Promise<void>
  /** Show the downloaded update, or the update log, in Finder. */
  revealUpdate(kind: 'file' | 'log', channel?: UpdateChannel): Promise<void>
  /** Look for the latest release (stable), or for the newest beta; nothing is downloaded by a look. */
  checkUpdates(channel?: UpdateChannel): Promise<{ state: 'off' | 'checking' | 'none' | 'available' | 'ready' | 'error'; detail?: string; latest?: string; url?: string; tag?: string; rel?: UpdateRel; current?: string; install?: InstallState; beta?: BetaState }>
  onUpdateState(cb: (s: { state: 'off' | 'checking' | 'none' | 'available' | 'ready' | 'error'; detail?: string; latest?: string; url?: string; tag?: string; rel?: UpdateRel; current?: string; install?: InstallState; beta?: BetaState }) => void): () => void
  /** The GitHub profiles, and the one each project acts as. Saving asks gh for the logins' tokens again. */
  identity: { state(): Promise<import('./identity').IdentityState>; save(identity: import('./identity').Identity): Promise<import('./identity').IdentityState> }
  getPrefs(): Promise<import('./types').Prefs>
  setPrefs(prefs: import('./types').Prefs): Promise<import('./types').Prefs>
  /** POC: the look an agent wrote for the chat, a draft waiting for Keep or Undo, and the way back to the system default. */
  chatModState(): Promise<import('./chatMod').ChatModState>
  onChatMod(cb: (s: import('./chatMod').ChatModState) => void): () => void
  chatModKeep(): Promise<void>
  chatModUndo(): Promise<void>
  /** Puts a version (by its number) or the system look in force; the look left is saved as a version. False when there is no such version or it already is. */
  chatModSwitch(to: number | 'system'): Promise<boolean>
  chatModRename(n: number, name: string): Promise<boolean>
  /** Deletes a version; the one in force cannot be. */
  chatModRemove(n: number): Promise<boolean>
  /** The figures a widget's series ask for, from the agent's own telemetry: a number, or null where Claude has not reported it. */
  readingSeries(agentId: string, series: import('./readings').SeriesSpec[]): Promise<Record<string, number | null>>
  /** Lets the draft's widgets load their data before it is kept. */
  chatModLoadData(): Promise<void>
  /** What the widgets' addresses answered, by `current:<id>` or `draft:<id>`, then by the feed's id. */
  widgetFeeds(): Promise<Record<string, Record<string, import('./widgets').FeedResult>>>
  onWidgetFeed(cb: (u: { key: string; feed: string; r: import('./widgets').FeedResult }) => void): () => void
  /** An agent asks for a picture of the window; nothing is taken until the person answers. */
  onShotAsk(cb: (ask: { id: string; agent: string }) => void): () => void
  answerShot(id: string, ok: boolean): Promise<void>
  onBtw(cb: (agentId: string, btw: { question: string; answer: string | null } | null) => void): () => void
  closeBtw(agentId: string): Promise<void>
  onChatReset(cb: (agentId: string, sessionId: string) => void): () => void
  /** Types the text into the agent's terminal as a prompt and presses Enter. Rejects while a menu is open. */
  chatSend(agentId: string, text: string): Promise<void>
  /** Saves an attached picture or file where the agent can read it; resolves to its path. */
  saveAttachment(agentId: string, name: string, bytes: ArrayBuffer, mime: string): Promise<string>
  /** A picture a message mentions by path, as a data URL ('' if it is not a small picture). */
  readImage(agentId: string, path: string): Promise<string>
  /** Switch to a permission mode: live for the ones in Claude's Shift+Tab cycle, by relaunching (same conversation) for the rest. */
  setMode(agentId: string, mode: string): Promise<void>
  /** Turn remote control (continuing the agent from a phone or the web) on or off; the agent restarts on its own session. */
  setRemote(agentId: string, on: boolean): Promise<void>
  /** An agent's remote control changed: waiting for its link, reachable at it, or refused by the program. */
  onRemote(cb: (agentId: string, state: RemoteState) => void): () => void
  /** Shift+Tab: move to the next permission mode. */
  chatCycleMode(agentId: string): Promise<void>
  /** A choice menu Claude is showing in its own terminal appeared (or, with null, went away). */
  onTerminalMenu(cb: (agentId: string, menu: TerminalMenu | null) => void): () => void
  /** Pick option `index` (0-based) in that menu, checking the highlight before pressing Enter. */
  answerMenu(agentId: string, index: number): Promise<void>
  /** After a rewind, the restored prompt is offered back to you to edit and send again. */
  onComposerPrefill(cb: (agentId: string, text: string) => void): () => void
  /** Esc: back out of the open menu. */
  cancelMenu(agentId: string): Promise<void>
  /** Esc on an open question or plan: the agent is told it was declined, as in the terminal. */
  cancelNeed(agentId: string): Promise<void>
  /** Open /rewind and go to the prompt that starts with this text; Claude's own confirmation follows as a menu. */
  rewindTo(agentId: string, promptText: string): Promise<void>
  /** Esc: interrupt what the agent is doing. */
  /** `restore` is the last message sent when nothing came after it: if Claude took it back into its input box, it is moved back to the message box. */
  chatInterrupt(agentId: string, restore?: string): Promise<void>
  /** Takes the messages waiting in the agent's queue back and empties its input box: all of them at once, as Claude has no way to take one. False when the agent cannot. */
  chatUnqueue(agentId: string): Promise<boolean>
  /** Ready-made agents for a project: built in, from Claude subagent files, and saved by the user. */
  listRoles(folder: string): Promise<Role[]>
  saveRole(r: { title: string; blurb: string; options: AgentOptions; nameHint?: string }): Promise<Role>
  deleteRole(id: string): Promise<void>
  getUsage(): Promise<UsageLimits>
  /** Every provider's usage allowances, as share left; agy's are asked for, so this can take a moment. */
  getLimits(refresh?: boolean): Promise<LimitWindow[]>
  /** What connecting a provider to the message box would change; null when there is nothing to connect. */
  /** What keeps an agent's program from the office's tools (agy's list names a program that is gone, or has no entry for this build), with the commands a repair runs. */
  officeCheck(agentId: string): Promise<OfficeCheck>
  /** Takes out the entries left behind and adds this build's, then says what is wrong now. The agent restarts afterwards to see it. */
  officeRepair(agentId: string): Promise<OfficeCheck>
  mailPlan(provider: ProviderId): Promise<{ files: string[]; commands: string[]; note: string } | null>
  /** Connects or disconnects it, after the user approved the plan; says the new state. */
  setMail(provider: ProviderId, on: boolean): Promise<ProviderInfo['mail']>
  /** The todo board of a project: lists of tasks the person and the agents both add to and finish. */
  todos: {
    get(folder: string): Promise<{ board: TodoBoard; key: string }>
    add(folder: string, i: { title: string; list?: string; notes?: string; needsYou?: boolean; parent?: string; labels?: string[] }): Promise<void>
    update(folder: string, id: string, p: { title?: string; notes?: string; needsYou?: boolean; status?: TodoStatus; blockedWhy?: string; parent?: string; labels?: string[] }): Promise<void>
    addLabel(folder: string, name: string, color?: LabelColor): Promise<void>
    renameLabel(folder: string, from: string, to: string): Promise<void>
    recolorLabel(folder: string, name: string, color: LabelColor): Promise<void>
    removeLabel(folder: string, name: string): Promise<void>
    /** Ask an agent about a task, or put it on one: recorded on the board; the message to send that agent is returned. */
    ask(folder: string, id: string, agentId: string, mode: 'ask' | 'work', words: string): Promise<{ message: string }>
    /** Names and sorts the tasks waiting in the Inbox, by asking a small model; how many were named. */
    tidyInbox(folder: string): Promise<number>
    /** What a tidy of the board would do; nothing is changed. */
    tidyPlan(folder: string): Promise<TidyPlan>
    /** Does a plan after copying the board aside. */
    tidyApply(folder: string, plan: TidyPlan): Promise<{ removed: number; nested: number; labelled: number; moved: number; backup: string }>
    /** Stops the reading of the titles for a tidy. */
    tidyCancel(folder: string): Promise<void>
    tidyCanUndo(folder: string): Promise<boolean>
    tidyUndo(folder: string): Promise<void>
    remove(folder: string, id: string): Promise<void>
    done(folder: string, id: string): Promise<void>
    reopen(folder: string, id: string): Promise<void>
    move(folder: string, id: string, list: string, index: number): Promise<void>
    addList(folder: string, name: string): Promise<void>
    renameList(folder: string, from: string, to: string): Promise<void>
    removeList(folder: string, name: string): Promise<void>
    /** How many open tasks wait on the person, for the top bar. */
    needsYou(folder: string): Promise<number>
    /** Does one thing to several tasks at once; how many it changed. */
    bulk(folder: string, ids: string[], op: { do: 'done' } | { do: 'reopen' } | { do: 'remove' } | { do: 'needsYou'; on: boolean } | { do: 'move'; list: string }): Promise<number>
    /** The scratch pad: markdown the person jots tasks in. */
    padGet(folder: string): Promise<string>
    padSet(folder: string, text: string): Promise<void>
    /** Makes tasks of the pad's checklist lines and takes them out of the pad; how many. */
    padMake(folder: string): Promise<number>
    /** Takes back the last conversion; how many tasks were removed. */
    padUndo(folder: string): Promise<number>
  }
  /** The shared library of skills, instructions and prompts, and the playbooks that say how agents use it. */
  workflows: {
    /** Every run recorded, oldest first, and how many are still open. */
    summary(): Promise<WorkflowSummary>
    /** With the version the window already has: answered nothing when it is still the latest. */
    summary(since: string | undefined): Promise<WorkflowSummary | null>
    /** The person's answer to a plan that is waiting; it is typed into the agent's prompt. A release lifts the hold on edits without approving. */
    decide(runId: string, state: 'approved' | 'changes' | 'released', o?: { note?: string; answers?: { question: string; answer: string }[] }): Promise<void>
    /** Close every open run as stopped ("Stop them now" when workflows are turned off). */
    stopAll(): Promise<void>
    /** The person's answer to a step of a run that waits for them; it is typed into the agent. */
    approveStep(runId: string, step: string, decision: 'approved' | 'changes', note?: string): Promise<void>
    /** Skip an optional step (a build or an approval): the run goes on, and the agent is told. */
    skipStep(runId: string, step: string, note?: string): Promise<void>
    /** Press Run on a step of the agent's (the plan, a build) that starts that way: the agent is told to begin. */
    startStep(runId: string, step: string, note?: string): Promise<void>
    /** The person does not approve a step of the agent's that waits for Run: the agent is told to wait for their instructions. */
    declineStep(runId: string, step: string, note?: string): Promise<void>
    /** The person's one answer to the agent's question to skip steps: yes skips them all with its reason, no keeps them. */
    answerSkip(runId: string, approve: boolean, note?: string): Promise<void>
    /** The person ends a run that cannot go on: what is left is set aside with the reason, and the agent is told to stop. */
    endRun(runId: string, why?: string): Promise<void>
    /** The person marks the agent's step the run stands on done by hand. */
    closeStep(runId: string, step: string): Promise<void>
    /** The person asks for a step they refused once more. */
    askAgain(runId: string, step: string): Promise<void>
    /** The person's answer to a refused step: skip it and go on, ask again later, or stop the run. */
    /** The person drops a run that never needed a workflow (only one with no work recorded). */
    dropRun(runId: string, note?: string): Promise<void>
    refusedAnswer(runId: string, step: string, choice: 'skip' | 'later' | 'stop', note?: string): Promise<void>
    /** Tell the agent again to push a branch the person approved (the go-ahead is sent once, and can be lost): reads its commits first. */
    nudgePush(runId: string): Promise<void>
    /** What the person is shown before approving a project file's check commands. */
    checkApproval(runId: string): Promise<{ workflow: string; file: string; hash: string; commands: string[]; before?: { hash: string; at: number; diff: { change: 'added' | 'removed' | 'same'; text: string }[] } }>
    /** Approve the commands of the run's workflow file (this exact version); the checks run at once. */
    approveChecks(runId: string): Promise<void>
    /** Do not approve them: the checks that wait are marked failed. */
    declineChecks(runId: string): Promise<void>
    /** Run a check again, with all its tries back. */
    rerunCheck(runId: string, step: string): Promise<void>
    /** Run a check that starts when the person presses Run (this one only). */
    runCheck(runId: string, step: string): Promise<void>
    /** Pass a check over; it no longer holds landing. */
    skipCheck(runId: string, step: string): Promise<void>
    /** The workflows a project can use: Standard, the global files and the project's own, with what is wrong with any that do not read. */
    definitions(project: string | null): Promise<import('./workflow').WorkflowEntry[]>
    /** Copies a workflow into the project or for everything; says the new one. */
    duplicate(project: string | null, id: string, to: 'global' | 'project'): Promise<import('./workflow').WorkflowEntry>
    /** The other workspaces, each with the workflows it keeps itself, for importing one. */
    others(project: string | null): Promise<{ project: string; name: string; workflows: import('./workflow').WorkflowEntry[] }[]>
    /** A copy of a workflow another workspace keeps, in this project or for everything. */
    import(source: string, id: string, project: string | null, to: 'global' | 'project'): Promise<import('./workflow').WorkflowEntry>
    /** Gives a workflow another name; its id and file stay. Pass the scope the list shows, "built-in" for the built-in Standard. */
    rename(project: string | null, id: string, scope: 'global' | 'project' | 'built-in', name: string): Promise<import('./workflow').WorkflowEntry>
    /** Deletes a workflow's file from the project or the global folder; the built-in Standard is deleted for good. */
    remove(project: string | null, id: string, scope: 'global' | 'project'): Promise<void>
    /** The project's workflow builder, made on first use and woken if asleep. What the person typed is sent to it once it can take it. */
    builder(project: string, first?: string, editing?: string): Promise<AgentRecord>
    /** The changes saved through the builder to one workflow, newest first. */
    history(project: string | null, id: string): Promise<import('./builder').HistoryEntry[]>
    /** The builder's draft against what is saved; null when it has none. */
    proposal(agentId: string, project: string | null): Promise<import('./builder').ProposalView | null>
    /** Saves the draft where the person chose, approving its commands for that exact file; says the saved workflow. */
    saveProposal(agentId: string, project: string | null, how: import('./builder').SaveHow): Promise<import('./workflow').WorkflowEntry>
    /** The person's edit of the draft: the whole workflow as they have it. Checked like a file; a bad edit is refused with every problem named. */
    editProposal(agentId: string, project: string | null, workflow: import('./workflow').Workflow): Promise<import('./builder').ProposalView>
    /** The running agents of a project that started before its workflow was set: they do not have the workflow tools until they restart. */
    stale(project: string | null): Promise<{ id: string; name: string }[]>
    /** Back to what the builder proposed. */
    undoProposalEdits(agentId: string, project: string | null): Promise<import('./builder').ProposalView>
    /** Throws the draft away. */
    discardProposal(agentId: string): Promise<void>
  }
  /** A shortcut pressed while a page in Preview had the keyboard: the app's own, handed back so its handlers run. */
  onAppKey(cb: (k: { key: string; code: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }) => void): () => void
  /** A file a page in Preview downloads: it starts, makes progress and ends. The path stays in the main process. */
  onPreviewDownload(cb: (d: DownloadInfo) => void): () => void
  /** Open a finished download, show it in its folder, or stop one under way, by its id. */
  previewDownload(id: string, what: 'open' | 'show' | 'cancel'): Promise<void>
  /** Fires when a run began, finished, got a commit or was stopped. */
  onWorkflows(cb: () => void): () => void
  onLanding(cb: () => void): () => void
  library: {
    list(): Promise<{ items: LibraryItem[]; usage: Record<string, { claude: number; agy: number; total: number }> }>
    /** What the library did for one agent, oldest first: what it started with, what was pointed at, what it read. */
    uses(agentId: string): Promise<LibraryUse[]>
    /** Per item, program and agent: delivered, pointed at, answered and used. */
    stats(): Promise<LibraryStats>
    /** Which items a message would point an agent of this project at, best first. */
    /** Agents whose program reports by hooks, that have worked since starting and never got one through to the office. */
    silent(folder: string): Promise<{ id: string; name: string }[]>
    /** The agents of this project that were given an opening text, and whether it is older than the playbook now. */
    holders(folder: string): Promise<{ id: string; name: string; provider: string; stale: boolean }[]>
    save(i: { id?: string; kind: LibraryKind; name: string; description: string; body: string }): Promise<LibraryItem>
    remove(id: string): Promise<void>
    /** Skills found on this computer that could be copied in. */
    sources(folder?: string): Promise<LibraryCandidate[]>
    /** Copies the skills in these folders (found by a fresh scan) into the library. */
    import(folder: string | undefined, dirs: string[]): Promise<{ added: string[]; skipped: { name: string; reason: string }[] }>
    /** Opens one of a skill's files in the Mac's program for it, or shows it in Finder (the skill's folder when the file is null). */
    file(id: string, file: string | null, action: 'open' | 'show'): Promise<void>
    /** Per item: loads and reads in the last 30 days, the last one ever, and which agents and accounts used it. */
    /** Swaps a copy the library holds for a link to its original (a folder the scan found), freeing the copy. */
    useOriginal(id: string, dir: string, anyway?: boolean): Promise<LibraryItem>
    /** The files of the copy that the original does not have the same: empty when the original is the same skill and more. */
    originalDiff(id: string, dir: string): Promise<string[]>
    /** Asks again for a skill's logo after a miss (the picture of its GitHub owner). */
    refreshLogo(id: string): Promise<void>
    /** The skills a GitHub repository holds, from the skills CLI. */
    installList(pkg: string): Promise<{ name: string; description: string }[]>
    /** Installs the named skills with the skills CLI into ~/.agents/skills and adds them to the library as links. */
    install(pkg: string, names: string[]): Promise<{ names: string[]; added: string[]; skipped: { name: string; reason: string }[] }>
    deletePlan(id: string): Promise<import('./library').DeletePlan>
    /** Deletes a skill's real folder, the links to it and its library entry; `anyway` confirms a project skill that git tracks. */
    delete(id: string, anyway?: boolean): Promise<import('./library').DeletePlan>
    usage30(): Promise<Record<string, SkillUse>>
    /** The MCP servers the programs' own files list (read only), which are off for the agents the app runs, and what each tool is told. */
    mcp(): Promise<import('./mcp').McpReport>
    /** Turns a server on or off for the agents the app runs; they pick it up when they next start. */
    setMcp(name: string, on: boolean): Promise<void>
    /** Tells a tool Allow, Ask or Deny for the agents the app runs, or null to leave it to the agent's permission mode. */
    setToolPolicy(tool: string, policy: import('./mcp').Policy | null): Promise<void>
    toolUsage(): Promise<import('./mcp').ToolUsage>
    /** Starts a server from its entry and says what it answers: its status and its tools. Only when asked. */
    connectMcp(id: string, digest?: string): Promise<import('./mcp').ProbeResult>
    /** What starting an entry would run, by the rule that starts it, with the digest a start of a project's entry must carry. */
    mcpDescribe(o: { id?: string; json?: string }): Promise<import('./mcp').Described>
    /** An entry as its file has it, with each secret masked. */
    mcpEntry(id: string): Promise<{ json: string; file: string; name: string; editable: boolean; masked: boolean }>
    /** Starts an entry as it is typed, before it is saved. */
    testMcp(o: { id?: string; json: string; digest?: string }): Promise<import('./mcp').ProbeResult>
    /** Writes an entry into its file: changes the one `id` names, or adds one at `target`. */
    saveMcp(o: { id?: string; name: string; target?: 'claude' | 'project' | 'agy'; folder?: string; json: string }): Promise<{ id: string }>
    removeMcp(id: string): Promise<void>
    /** What taking a server out of some of its places would change, before anything is. */
    mcpRemovalPlan(id: string, mode: import('./mcp').RemovalMode, placeId?: string): Promise<import('./mcp').RemovalPlan>
    mcpRemoval(id: string, mode: import('./mcp').RemovalMode, placeId: string | undefined, shown: import('./mcp').RemovalPlan): Promise<void>
    /** The same for a skill's links: which folders it would be taken out of, and which hold a copy that stays. */
    skillRemovalPlan(id: string, scope: { scope: 'project'; folder: string } | { scope: 'projects' | 'global' | 'all' | 'keep-global' }): Promise<{ steps: { action: 'link' | 'unlink'; target: string; dir: string; label: string }[]; left: string[] }>
    skillRemoval(id: string, scope: { scope: 'project'; folder: string } | { scope: 'projects' | 'global' | 'all' | 'keep-global' }, shown: { steps: { action: 'link' | 'unlink'; target: string; dir: string; label: string }[]; left: string[] }): Promise<void>
    /** Where each skill works: on for Claude, and linked into each other program's folder. */
    places(folder?: string): Promise<SkillPlaces>
    /** Switches a skill on or off for every Claude account in the app. */
    setClaude(id: string, on: boolean): Promise<void>
    /** Links a skill from the library into a program's skills folder, or takes our link out. A real folder there is never touched. */
    link(id: string, target: string, on: boolean, folder?: string): Promise<void>
    /** The global playbook and the workspace's. */
    playbook(folder?: string): Promise<{ global: PlaybookRule[]; workspace: PlaybookRule[] }>
    /** Saves a playbook: the global one when the scope is null, else that workspace's. */
    setPlaybook(scope: string | null, rules: PlaybookRule[]): Promise<PlaybookRule[]>
    /** The switches of the global playbook (what the check before acting is set to). */
    /** What an agent of that program would be told for this workspace. */
    preview(folder: string, provider: ProviderId): Promise<LibraryPreview>
  }
  /** Entries of ours the program still lists for a build that was removed (each makes the program fail when it tries the office). */
  mailStale(provider: ProviderId): Promise<{ name: string; program: string }[]>
  /** Takes one of those out through the program's own command; what is left behind is returned. */
  forgetMail(provider: ProviderId, name: string): Promise<{ name: string; program: string }[]>
  /** Dev servers each agent has started, by agent id. */
  listProcs(agentId: string): Promise<import('./types').ProcInfo[]>
  stopProc(agentId: string, pid: number): Promise<boolean>
  getServers(): Promise<Record<string, DevServer[]>>
  onServers(cb: (s: Record<string, DevServer[]>) => void): () => void
  /** Open a local address in the system browser. */
  openExternal(url: string): Promise<void>
  /** Continue anyway on a Preview site whose certificate just failed: that host is accepted until the app closes. False for a host that did not fail. */
  allowPreviewCert(host: string): Promise<boolean>
  /** The hosts "Continue anyway" was chosen for, until the app closes. */
  previewCertsAllowed(): Promise<string[]>
  /** What the Preview's one shared session holds: the page being shown (by host, with its port) and the other sites with cookies. */
  previewSites(current?: string): Promise<PreviewSites>
  /** Clear one site's cookies and stored data from that session; it is also what every agent's Preview sees. */
  clearPreviewSite(site: string): Promise<void>
  clearPreviewSites(): Promise<void>
  /** The Preview tells the app which web page is this agent's (null: it is gone), so a browser tool can be given it. */
  previewPage(agentId: string, webContentsId: number | null): void
  /** The sites the person allowed in the Preview, passed on so a browser tool's ask is answered by them. */
  previewSitesAllowed(sites: string[]): void
  /** The person's answer to "csr-1 wants to open this site". Allowing is told by the list above; this is for no. */
  previewAskAnswer(agentId: string, url: string, ok: boolean): void
  /** Cut an agent's browser tools off; a tool may connect again by itself, on its next command. */
  browserDisconnect(agentId: string): void
  onBrowserActivity(cb: (a: BrowserActivity) => void): () => void
  /** A browser tool wants to open a site the person has not allowed yet. */
  onPreviewAsk(cb: (a: { agentId: string; url: string }) => void): () => void
  /** A browser tool asked for a page and the agent has none: the Preview makes one. */
  onPreviewOpen(cb: (a: { agentId: string; url: string }) => void): () => void
  onUsage(cb: (u: UsageLimits) => void): () => void
  /** What the person did on a workflow that the agent was not told (it was over): a card for the chat, in the words the agent would have got. */
  onReceipt(cb: (agent: string, text: string, at: number) => void): () => void
  onBudgetAlert(cb: (agentId: string, level: 'near' | 'over') => void): () => void
  /** Claude's plan approval menu opened (true) or closed (false) in an agent's terminal. */
  onPlanMenu(cb: (agentId: string, open: boolean) => void): () => void
  listCommands(agentId: string): Promise<PaletteCommand[]>
  /** Types /name args into the agent's terminal, between turns only. */
  runCommand(agentId: string, name: string, args: string): Promise<void>
  /** 0: approve and auto-accept edits · 1: approve, review each edit · 2: keep planning, with feedback. */
  answerPlan(agentId: string, choice: 0 | 1 | 2, feedback?: string): Promise<void>
  /** Claude's question menu opened (true) or closed (false) in an agent's terminal. */
  onQuestionMenu(cb: (agentId: string, open: boolean) => void): () => void
  /** Answers the open question menu key by key; rejects if the menu stopped matching (then finish it in the terminal). */
  answerQuestions(agentId: string, answers: QuestionAnswer[]): Promise<void>
  /** A notification was clicked: bring that agent up. */
  onSelectAgent(cb: (agentId: string) => void): () => void
  code: CodeApi
}

/** A merge into the base branch that git held back: which agent, which commit of its branch, what holds it, and whether the person said not yet (the band is put away, the marker stays). */
export interface LandingHold {
  agentId: string
  head: string
  held: string[]
  declined: boolean
}

export interface OfficeCheck {
  problem: 'left-behind' | 'missing' | null
  program?: string
  commands: string[]
}
