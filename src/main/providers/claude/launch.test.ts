import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { agentEnv, allowInSettings, curlHeaderConfig, hookSettings, launchArgs, mcpConfig, telemetryEnv } from './launch'

describe('claude launch', () => {
  it('starts a fresh session with a fixed id and name', () => {
    expect(launchArgs({ sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json' })).toEqual([
      '--session-id', 'abc', '--name', 'ada', '--settings', '/s.json'
    ])
  })

  it('lets the session be controlled from claude.ai or the phone when the agent\'s Remote option is on, under its name', () => {
    expect(launchArgs({ sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json', options: { remote: true } })).toEqual([
      '--session-id', 'abc', '--name', 'ada', '--settings', '/s.json', '--remote-control', 'ada'
    ])
    // Not asked: nothing added.
    expect(launchArgs({ sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json' })).not.toContain('--remote-control')
  })

  it('resumes a session that already ran', () => {
    expect(launchArgs({ sessionId: 'abc', name: 'ada', started: true, settingsFile: '/s.json' })).toEqual([
      '--resume', 'abc', '--settings', '/s.json'
    ])
  })

  it('forks another session on its first launch, then resumes its own', () => {
    const o = { sessionId: 'new', name: 'ada2', forkOf: 'src', settingsFile: '/s.json' }
    expect(launchArgs({ ...o, started: false })).toEqual(['--resume', 'src', '--fork-session', '--name', 'ada2', '--settings', '/s.json'])
    expect(launchArgs({ ...o, started: true })).toEqual(['--resume', 'new', '--settings', '/s.json'])
  })

  // Claude Code asks "Adding a new directory" for each --add-dir folder at every start, so the folders go in the settings file instead (see hookSettings).
  it('never passes a folder with --add-dir, even when it is handed one', () => {
    const o = { sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json', addDirs: ['/home/aw/attachments', '/home/aw/library'] }
    expect(launchArgs(o)).toEqual(['--session-id', 'abc', '--name', 'ada', '--settings', '/s.json'])
    expect(launchArgs({ ...o, started: true })).not.toContain('--add-dir')
  })

  it('passes an explicit permission mode through when one is set', () => {
    expect(launchArgs({ sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json', permissionMode: 'default' })).toEqual([
      '--session-id', 'abc', '--name', 'ada', '--settings', '/s.json', '--permission-mode', 'default'
    ])
  })

  it('gives each agent the office MCP server under its own identity', () => {
    expect(launchArgs({ sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json', mcpFile: '/m.json' })).toEqual([
      '--session-id', 'abc', '--name', 'ada', '--settings', '/s.json', '--mcp-config', '/m.json'
    ])
    expect(mcpConfig({ url: 'http://127.0.0.1:9/mcp', agentToken: 'secret-a1' })).toEqual({
      mcpServers: { 'agent-world': { type: 'http', url: 'http://127.0.0.1:9/mcp', headers: { Authorization: 'Bearer secret-a1' } } }
    })
  })

  it('launches with the options chosen when hiring', () => {
    const args = launchArgs({
      sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json',
      options: { model: 'sonnet', effort: 'high', permissionMode: 'acceptEdits', instructions: 'Prefer small commits.', chrome: true }
    })
    expect(args).toEqual([
      '--session-id', 'abc', '--name', 'ada', '--settings', '/s.json',
      '--model', 'sonnet', '--effort', 'high', '--permission-mode', 'acceptEdits', '--append-system-prompt', 'Prefer small commits.', '--chrome'
    ])
  })

  it('a resumed session relaunches with its current model and effort, so switching never touches global settings', () => {
    expect(launchArgs({ sessionId: 'abc', name: 'ada', started: true, settingsFile: '/s.json', options: { model: 'opus', effort: 'max' } })).toEqual([
      '--resume', 'abc', '--settings', '/s.json', '--model', 'opus', '--effort', 'max'
    ])
  })

  it('an explicit hire option wins over the app-wide permission mode', () => {
    const args = launchArgs({ sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json', permissionMode: 'manual', options: { permissionMode: 'plan' } })
    expect(args.slice(-2)).toEqual(['--permission-mode', 'plan'])
  })

  it('pipes the statusline JSON to the app with curl, and curl.exe on Windows, with the token in a file and never on the command line', () => {
    const mac = hookSettings({ url: 'http://127.0.0.1:9/hook', token: 't', headerFile: '/h/curl.cfg', permissionTimeoutSec: 300, platform: 'darwin' })
    expect(mac.statusLine).toEqual({
      type: 'command',
      command: 'curl -s --max-time 2 -X POST -K "/h/curl.cfg" -H "Content-Type: application/json" --data-binary @- http://127.0.0.1:9/status'
    })
    expect(mac.statusLine.command).not.toContain('Bearer')
    const win = hookSettings({ url: 'http://127.0.0.1:9/hook', token: 't', headerFile: 'C:\\h\\curl.cfg', permissionTimeoutSec: 300, platform: 'win32' })
    expect(win.statusLine.command.startsWith('curl.exe ')).toBe(true)
  })

  it("writes the token as a curl config line, for curl's -K", () => {
    expect(curlHeaderConfig('t0k')).toBe('header = "Authorization: Bearer t0k"\n')
  })

  it('routes every watched event to our HTTP hook with the token', () => {
    const s = hookSettings({ url: 'http://127.0.0.1:9/hook', token: 't0k', headerFile: '/h/curl.cfg', permissionTimeoutSec: 300, platform: 'darwin' })
    const pre = s.hooks.PreToolUse[0]!.hooks[0]!
    expect(pre).toMatchObject({ type: 'http', url: 'http://127.0.0.1:9/hook', headers: { Authorization: 'Bearer t0k' } })
    expect(Object.keys(s.hooks).sort()).toEqual(
      ['Notification', 'PermissionRequest', 'PostCompact', 'PostToolUse', 'PostToolUseFailure', 'PreCompact', 'PreToolUse', 'SessionEnd', 'SessionStart', 'Stop', 'StopFailure', 'SubagentStart', 'SubagentStop', 'UserPromptSubmit'].sort()
    )
  })

  it('gives Claude a longer permission hook timeout than ours, so our fallback answer always lands first', () => {
    const s = hookSettings({ url: 'http://127.0.0.1:9/hook', token: 't', headerFile: '/h/curl.cfg', permissionTimeoutSec: 300, platform: 'darwin' })
    expect(s.hooks.PermissionRequest[0]!.hooks[0]!.timeout).toBeGreaterThan(300)
    expect(s.hooks.PreToolUse[0]!.hooks[0]!.timeout).toBeLessThanOrEqual(5)
  })
})

describe('the rules in an agent\'s own settings', () => {
  const base = { url: 'http://127.0.0.1:9/hook', token: 't', headerFile: '/h/curl.cfg', permissionTimeoutSec: 300, platform: 'darwin' as const }
  it('carries the allow, ask and deny rules it is given, in the settings only this agent reads', () => {
    const s = hookSettings({ ...base, rules: { allow: ['Read'], ask: ['Bash'], deny: ['mcp__higgsfield', 'WebFetch'] } }) as { permissions?: unknown }
    expect(s.permissions).toEqual({ allow: ['Read'], ask: ['Bash'], deny: ['mcp__higgsfield', 'WebFetch'] })
  })
  it('has no permissions at all when there is no rule, so nothing changes for an agent without any', () => {
    expect('permissions' in hookSettings(base)).toBe(false)
    expect('permissions' in hookSettings({ ...base, rules: { allow: [], ask: [], deny: [] } })).toBe(false)
    expect('permissions' in hookSettings({ ...base, addDirs: [] })).toBe(false)
  })
})

describe('the folders an agent may read without asking', () => {
  const base = { url: 'http://127.0.0.1:9/hook', token: 't', headerFile: '/h/curl.cfg', permissionTimeoutSec: 300, platform: 'darwin' as const }
  const dirs = ['/home/aw/attachments', '/home/aw/library']
  // Given with --add-dir, Claude Code asks about each of them at every start; given here it does not ask.
  it('are written as additionalDirectories in the agent\'s settings, whether or not it has rules', () => {
    expect((hookSettings({ ...base, addDirs: dirs }) as { permissions?: unknown }).permissions).toEqual({ additionalDirectories: dirs })
  })
  it('sit beside the rules, which stay as they were', () => {
    const rules = { allow: ['Read'], ask: ['Bash'], deny: ['WebFetch'] }
    expect((hookSettings({ ...base, rules, addDirs: dirs }) as { permissions?: unknown }).permissions).toEqual({ ...rules, additionalDirectories: dirs })
  })
})

describe('agent environment', () => {
  it('drops the launching Claude session\'s link variables so each agent is its own session', () => {
    const env = agentEnv({
      PATH: '/bin',
      CLAUDECODE: '1',
      CLAUDE_PID: '9',
      CLAUDE_CODE_CHILD_SESSION: '1',
      CLAUDE_CODE_SESSION_ID: 'host',
      CLAUDE_CODE_MESSAGING_TOKEN: 'secret',
      CLAUDE_CODE_ENTRYPOINT: 'desktop',
      CLAUDE_PREVIEW_CLASSIFIER_FLOOR: 'x'
    })
    expect(env).toEqual({ PATH: '/bin' })
  })

  it('keeps the user\'s own provider and API configuration', () => {
    const env = agentEnv({ CLAUDE_CODE_USE_BEDROCK: '1', ANTHROPIC_API_KEY: 'k', ANTHROPIC_BASE_URL: 'u', AWS_REGION: 'r' })
    expect(env).toEqual({ CLAUDE_CODE_USE_BEDROCK: '1', ANTHROPIC_API_KEY: 'k', ANTHROPIC_BASE_URL: 'u', AWS_REGION: 'r' })
  })
})


describe('house rules', () => {
  const base = { sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json' }
  const prompt = (a: string[]) => a[a.indexOf('--append-system-prompt') + 1]
  it('come before the agent\'s own instructions', () => {
    expect(prompt(launchArgs({ ...base, houseRules: ' Small commits. ', options: { instructions: 'Review only.' } }))).toBe('Small commits.\n\nReview only.')
  })
  it('stand alone when the agent has none, and add nothing when empty', () => {
    expect(prompt(launchArgs({ ...base, houseRules: 'Small commits.' }))).toBe('Small commits.')
    expect(launchArgs({ ...base, houseRules: '  ' })).not.toContain('--append-system-prompt')
  })

  it('loads each plugin folder for this session only', () => {
    const args = launchArgs({ sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json', pluginDirs: ['/lib/run/a1'] })
    expect(args.slice(-2)).toEqual(['--plugin-dir', '/lib/run/a1'])
    expect(launchArgs({ sessionId: 'abc', name: 'ada', started: false, settingsFile: '/s.json' })).not.toContain('--plugin-dir')
  })

  // `pkill -f agent-browser` from one agent ended every agent whose command line held the tool's name: nothing of the sort may be in the arguments.
  it('keeps the tools it allows off the command line, where another process\'s pkill -f would match them', () => {
    const args = launchArgs({ sessionId: 'abc', name: 'ada', started: true, settingsFile: '/s.json', mcpFile: '/m.json', pluginDirs: ['/p'], houseRules: 'Read the browser skill.', allowTools: ['mcp__agent-world__library_get', 'Bash(npx -y agent-browser@0.41.2:*)'] } as Parameters<typeof launchArgs>[0])
    expect(args).not.toContain('--allowedTools')
    expect(args.join(' ')).not.toContain('agent-browser')
  })

  describe('the tools an agent may use without asking, written to its settings file', () => {
    const dir = mkdtempSync(join(tmpdir(), 'aw-allow-'))
    afterAll(() => rmSync(dir, { recursive: true, force: true }))
    it('are added to the rules already there, once each, keeping the rest of the file', () => {
      const f = join(dir, 'settings.json')
      writeFileSync(f, JSON.stringify({ hooks: { Stop: [] }, permissions: { allow: ['Read'], deny: ['mcp__github'] } }), { mode: 0o600 })
      allowInSettings(f, ['Bash(npx -y agent-browser@0.41.2:*)', 'Read'])
      allowInSettings(f, ['Bash(npx -y agent-browser@0.41.2:*)'])
      const s = JSON.parse(readFileSync(f, 'utf8'))
      expect(s.permissions).toEqual({ allow: ['Read', 'Bash(npx -y agent-browser@0.41.2:*)'], deny: ['mcp__github'] })
      expect(s.hooks).toEqual({ Stop: [] })
      expect(statSync(f).mode & 0o777).toBe(0o600)
    })
    it('make the file when it has no permissions yet, and leave it alone when there is nothing to allow', () => {
      const f = join(dir, 'bare.json')
      writeFileSync(f, JSON.stringify({ hooks: {} }))
      allowInSettings(f, [])
      expect(JSON.parse(readFileSync(f, 'utf8'))).toEqual({ hooks: {} })
      allowInSettings(f, ['mcp__agent-world__library_get'])
      expect(JSON.parse(readFileSync(f, 'utf8')).permissions).toEqual({ allow: ['mcp__agent-world__library_get'] })
    })
  })

  describe('telemetry for the office', () => {
    it('sends only Claude Code\'s events to the office\'s own server, under the agent\'s own token, and nothing else anywhere', () => {
      expect(telemetryEnv('http://127.0.0.1:5123/hook', 'tok')).toEqual({
        CLAUDE_CODE_ENABLE_TELEMETRY: '1',
        OTEL_LOGS_EXPORTER: 'otlp',
        OTEL_METRICS_EXPORTER: 'none',
        OTEL_TRACES_EXPORTER: 'none',
        OTEL_EXPORTER_OTLP_LOGS_PROTOCOL: 'http/json',
        OTEL_EXPORTER_OTLP_LOGS_ENDPOINT: 'http://127.0.0.1:5123/v1/logs',
        OTEL_EXPORTER_OTLP_LOGS_HEADERS: 'Authorization=Bearer tok'
      })
    })

    it('is nothing when there is no server to send to', () => {
      expect(telemetryEnv('', 'tok')).toEqual({})
    })

    it('leaves out what the person said or Claude replied: those are only sent when asked for', () => {
      expect(Object.keys(telemetryEnv('http://127.0.0.1:1/hook', 't')).join()).not.toMatch(/LOG_USER_PROMPTS|LOG_ASSISTANT|RAW_API/)
    })
  })
})
