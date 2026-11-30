import type { ReactNode } from 'react'

/** Run in terminal: a terminal window with a play triangle in it. */
const RUN_PATH = 'M4 5h16v14H4zM10 9v6l5-3z'

/** That icon as markup, for the button put on code blocks in a reply, which is made outside React. */
export const runIconMarkup = (size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="${RUN_PATH}"/></svg>`

/** Copy: two sheets, one behind the other. As markup, for the button put on a quoted block in a reply. */
export const copyIconMarkup = (size = 14) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M9 9h11v11H9zM5 15V4h11"/></svg>`
/** The same button once it has copied: a tick. */
export const tickIconMarkup = (size = 14) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>`

// Plain outline icons (24 grid, 2px square-ended strokes): the 8-bit bitmaps read badly this small.
const ICONS = {
  history: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  crew: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></>,
  money: <><circle cx="12" cy="12" r="9" /><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 6v12" /></>,
  week: <><rect x="3" y="4" width="18" height="18" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  pin: <><path d="M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7" /></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  list: <><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></>,
  notes: <><path d="M5 3h11l4 4v14H5z" /><path d="M15 3v5h5M8 12h8M8 16h5" /></>,
  todo: <><rect x="4" y="3" width="16" height="18" /><path d="M8 9l2 2 3-3M8 16h8" /></>,
  workflow: <><rect x="3" y="4" width="5" height="5" /><rect x="16" y="4" width="5" height="5" /><rect x="9.5" y="15" width="5" height="5" /><path d="M8 6.5h8M5.5 9v3.5h13V9M12 12.5V15" /></>,
  library: <path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z" />,
  gear: <path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4" />,
  panel: <><rect x="3" y="3" width="18" height="18" /><path d="M15 3v18" /></>,
  // Full screen: two arrows pulling apart, and pointing at each other once in.
  expand: <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />,
  shrink: <path d="M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7" />,
  keyboard: <><rect x="2" y="6" width="20" height="12" /><path d="M6 10h1M10 10h1M14 10h1M18 10h1M7 14h10" /></>,
  // The picture editor's tools.
  pen: <><path d="M3 21l1-5L16 4l4 4L8 20z" /><path d="M14 6l4 4" /></>,
  line: <path d="M4 20L20 4" />,
  arrow: <path d="M4 20L20 4M9 4h11v11" />,
  rect: <rect x="4" y="5" width="16" height="14" />,
  ellipse: <ellipse cx="12" cy="12" rx="9" ry="7" />,
  text: <path d="M5 6V4h14v2M12 4v16M9 20h6" />,
  hide: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /><path d="M3 3l18 18" /></>,
  undo: <><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>,
  redo: <><path d="M15 14l5-5-5-5" /><path d="M20 9H10a6 6 0 0 0 0 12h3" /></>,
  folder: <path d="M3 6h7l2 2h9v11H3z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3.5 3.2 3.5 14.8 0 18M12 3c-3.5 3.2-3.5 14.8 0 18" /></>,
  layers: <path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5" />,
  unlink: <path d="M9.5 14.5l5-5M8 11l-2.5 2.5a3.5 3.5 0 0 0 5 5L13 16M16 13l2.5-2.5a3.5 3.5 0 0 0-5-5L11 8M4 4l3 3M20 20l-3-3" />,
  trash: <path d="M3 6h18M8 6V3h8v3M6 6l1 15h10l1-15M10 11v6M14 11v6" />,
  // A note from a hook, and the fold button on it.
  flag: <path d="M5 21V4h13l-3 4.5 3 4.5H5" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  // Up: with the chevron, previous and next.
  up: <path d="M6 15l6-6 6 6" />,
  minus: <path d="M5 12h14" />,
  present: <path d="M7 4v16l13-8z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  table: <><rect x="3" y="4" width="18" height="16" /><path d="M3 10h18M3 15h18M9 4v16" /></>,
  // The kinds of tool on the profile card.
  terminal: <path d="M4 5h16v14H4zM7 10l3 2-3 2M12 15h5" />,
  run: <path d={RUN_PATH} />,
  // Agent Memory: a note pinned to a board.
  memory: <path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h3" />,
  plug: <path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3" />,
  search: <><circle cx="10" cy="10" r="6" /><path d="M15 15l6 6" /></>,
  file: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  tick: <path d="M5 12.5l4.5 4.5L19 7" />,
  // Two ticks: mark all as read.
  ticks: <path d="M2 12.5l4.5 4.5L15 8M10 14l3 3 9-10" />,
  cross: <path d="M6 6l12 12M18 6L6 18" />,
  // The Preview's browser bar.
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  forward: <path d="M5 12h14M13 6l6 6-6 6" />,
  reload: <path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5" />,
  pointer: <path d="M5 3l14 7-6 2-2 6z" />,
  download: <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />,
  desktop: <path d="M3 4h18v12H3zM8 20h8M12 16v4" />,
  tablet: <><rect x="4" y="2" width="16" height="20" /><path d="M11 18h2" /></>,
  phone: <><rect x="7" y="2" width="10" height="20" /><path d="M11 18h2" /></>,
  // Remote control: copy the link, show it as a code, turn it off.
  copy: <path d="M9 9h11v11H9zM5 15V4h11" />,
  qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1" /></>,
  power: <path d="M12 3v8M6.4 6.8a8 8 0 1 0 11.2 0" />,
  // The side panel's view tabs.
  // The office, and hiding it.
  office: <path d="M3 21V5h12v16M15 9h6v12M7 9h4M7 13h4M7 17h4M18 13h.01M18 17h.01" />,
  chat: <path d="M4 4h16v12H10l-5 4v-4H4z" />,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  // The agent menu: sleep, fork, hand a branch over, rename, a label.
  moon: <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />,
  clone: <><rect x="3" y="3" width="8" height="8" /><rect x="13" y="13" width="8" height="8" /><path d="M11 7h4v6M13 17H7v-4" /></>,
  handoff: <path d="M3 12h14M12 6l6 6-6 6M21 5v14" />,
  pencil: <path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4" />,
  tag: <path d="M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01" />,
  data: <><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" /></>,
  traces: <path d="M3 8h14M13 4l4 4-4 4M21 16H7M11 12l-4 4 4 4" />
} satisfies Record<string, ReactNode>

export type HeaderIconName = keyof typeof ICONS

/** The same outline icons without a button around them, for toolbars elsewhere. */
export function OutlineIcon({ name, size = 16 }: { name: HeaderIconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

/**
 * A top-bar button shown as an icon, to save room. Its name is still the accessible name, and the tooltip
 * (the hint, drawn by CSS) appears the moment the pointer or keyboard focus arrives, with no delay.
 */
export function IconButton({ icon, label, tip, onClick, disabled, pressed, expanded, haspopup, badge, alert, dim, className = '' }: { icon: HeaderIconName; label: string; tip: string; onClick: () => void; disabled?: boolean; pressed?: boolean; expanded?: boolean; haspopup?: boolean; badge?: number; /** A blinking dot: something behind it needs the person. */ alert?: boolean; /** Drawn quieter: the thing it opens is switched off. */ dim?: boolean; className?: string }) {
  return (
    <button className={`tip-btn ${dim ? 'dim' : ''} ${className}`} onClick={onClick} disabled={disabled} aria-label={label} aria-pressed={pressed} aria-expanded={expanded} aria-haspopup={haspopup ? 'dialog' : undefined} data-tip={tip === label ? label : `${label} · ${tip}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
        {ICONS[icon]}
      </svg>
      {badge !== undefined && <span className="tip-badge" aria-hidden="true">{badge}</span>}
      {alert && <span className="adot need" aria-hidden="true" data-testid={`${icon}-dot`} />}
    </button>
  )
}
