/** Why the app asked an agent's program to end; anything else that ends it is `outside` (another process, a crash, the program quitting itself). */
export type EndedBy = 'sleep' | 'restart' | 'remove' | 'stop' | 'quit' | 'outside'

const SIGNALS: Record<number, string> = { 1: 'SIGHUP', 2: 'SIGINT', 3: 'SIGQUIT', 6: 'SIGABRT', 9: 'SIGKILL', 11: 'SIGSEGV', 13: 'SIGPIPE', 15: 'SIGTERM' }

/** One line for exits.log: enough to tell a kill from outside (SIGKILL, `outside`) from the app's own sleep or restart when an agent is found asleep mid-turn. */
export function exitRecord(e: { t: number; agent: string; name: string; provider: string; ranMs: number; activity?: string; exitCode: number; signal?: number; endedBy?: EndedBy }) {
  return {
    t: e.t,
    agent: e.agent,
    name: e.name,
    provider: e.provider,
    ranSec: Math.round(e.ranMs / 1000),
    activity: e.activity,
    exitCode: e.exitCode,
    signal: e.signal ? (SIGNALS[e.signal] ?? String(e.signal)) : null,
    endedBy: e.endedBy ?? 'outside'
  }
}
