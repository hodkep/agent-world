/** A file a page in Preview downloads, as the toolbar's list shows it. The path stays in the main process: the page and the renderer only ever name a download by its id. */
export interface DownloadInfo {
  id: string
  name: string
  state: 'progressing' | 'done' | 'failed' | 'cancelled'
  received: number
  /** 0 when the page did not say how big it is. */
  total: number
  /** False for a file that can run code: it is shown in its folder, never opened. */
  canOpen: boolean
}

const MAX_NAME = 120

/** The name a download is saved under: the last part of what the page gave, with no hidden-file dot, no control or text-direction characters, and a length that fits. */
export function safeName(raw: string): string {
  // eslint-disable-next-line no-control-regex
  const last = raw.split(/[\\/]/).pop()!.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().replace(/^\.+/, '').trim()
  if (!last) return 'download'
  if (last.length <= MAX_NAME) return last
  const dot = last.lastIndexOf('.')
  const ext = dot > 0 && last.length - dot <= 12 ? last.slice(dot) : ''
  return last.slice(0, MAX_NAME - ext.length) + ext
}

/** The first of "name", "name (1)", "name (2)"… that is not taken, the number before the ending. */
export function uniqueName(name: string, taken: (n: string) => boolean): string {
  if (!taken(name)) return name
  const dot = name.lastIndexOf('.')
  const stem = dot > 0 ? name.slice(0, dot) : name
  const ext = dot > 0 ? name.slice(dot) : ''
  for (let i = 1; ; i++) {
    const n = `${stem} (${i})${ext}`
    if (!taken(n)) return n
  }
}

// What a double click would run: apps, scripts, installers, shortcuts, disk images, Office files with macros, and pages with scripts.
const RUNS_CODE = new Set(['app', 'command', 'sh', 'bash', 'zsh', 'csh', 'ksh', 'pkg', 'mpkg', 'dmg', 'iso', 'exe', 'msi', 'bat', 'cmd', 'com', 'scr', 'ps1', 'vbs', 'vbe', 'wsf', 'jar', 'js', 'jse', 'py', 'pl', 'rb', 'php', 'scpt', 'scptd', 'workflow', 'action', 'terminal', 'tool', 'webloc', 'inetloc', 'url', 'lnk', 'reg', 'apk', 'dylib', 'so', 'dll', 'pyc', 'run', 'hta', 'jnlp', 'chm', 'cpl', 'msp', 'mst', 'deb', 'rpm', 'appimage', 'xlsm', 'xlam', 'xla', 'docm', 'dotm', 'pptm', 'ppam', 'sldm', 'xltm', 'html', 'htm', 'xhtml', 'svg', 'mht', 'mhtml'])

/** Whether the app may hand this file to the system's default program. A file with no ending is not opened: it may be a script. */
export function canOpen(name: string): boolean {
  const dot = name.lastIndexOf('.')
  if (dot <= 0 || dot === name.length - 1) return false
  return !RUNS_CODE.has(name.slice(dot + 1).toLowerCase())
}
