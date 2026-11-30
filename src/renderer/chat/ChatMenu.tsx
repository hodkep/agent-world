import { useEffect, useRef, useState } from 'react'
import type { RemoteState } from '../../shared/types'
import { OutlineIcon } from '../panel/IconButton'
import { keysOf } from '../shortcuts'
import { Modal } from '../panel/Modal'
import { QrCode, RemoteConfirm, RemoteRows } from './RemoteControl'

/** The conversation's less common tools, folded into one button so they do not take a row: search, notes, export and remote control, in groups. */
export function ChatMenu({ agentId, agentName, working, remote, markdown, onSearch }: { agentId: string; agentName: string; working: boolean; /** Absent for a program that cannot be continued from a phone. */ remote?: RemoteState; markdown: () => string; onSearch: () => void }) {
  const [open, setOpen] = useState(false)
  // The menu answers its own Remote control rows, so a chat in a grid pane (which has no header of its own) works as the open one does.
  const [ask, setAsk] = useState<boolean | null>(null)
  const [qr, setQr] = useState(false)
  const [note, setNote] = useState('')
  const wrap = useRef<HTMLSpanElement>(null)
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
  const flash = (text: string) => (setNote(text), setTimeout(() => setNote(''), 2500))
  return (
    <span className="chat-menu menu-wrap" ref={wrap}>
      {note && <span className="chat-note" role="status">{note}</span>}
      <button className="icon-btn" aria-haspopup="menu" aria-expanded={open} aria-label="Conversation tools" title="Search, save notes, copy" onClick={() => setOpen((o) => !o)}>
        ⋯
      </button>
      {open && (
        <div className="pop-menu right chat-pop" role="menu" aria-label="Conversation tools">
          <div className="menu-group">
          <div className="menu-label">Conversation</div>
          <button role="menuitem" title="Find in the conversation" onClick={() => (setOpen(false), onSearch())}>
            <span className="l">
              <OutlineIcon name="search" size={14} />
              Search
            </span>
            <kbd>{keysOf('chat-find')}</kbd>
          </button>
          <button
            role="menuitem"
            onClick={() =>
              void window.aw.saveNotes(agentId).then(
                () => (setOpen(false), flash('Notes saved')),
                () => (setOpen(false), flash('Nothing to save yet'))
              )
            }
          >
            <span className="l">
              <OutlineIcon name="notes" size={14} />
              <span className="mi-text">
                Save notes
                <small>A short record, to the notes folder</small>
              </span>
            </span>
          </button>
          <button role="menuitem" onClick={() => void navigator.clipboard.writeText(markdown()).then(() => (setOpen(false), flash('Copied')))}>
            <span className="l">
              <OutlineIcon name="copy" size={14} />
              Copy as Markdown
            </span>
          </button>
          </div>
          {remote && (
            <>
              <div className="menu-group">
              <div className="menu-label">Remote</div>
              <RemoteRows state={remote} onToggle={() => setAsk(remote.state === 'off')} onCopy={() => remote.state === 'on' && void navigator.clipboard.writeText(remote.link).then(() => flash('Link copied'))} onQr={() => setQr(true)} close={() => setOpen(false)} />
              </div>
            </>
          )}
        </div>
      )}
      {ask !== null && <RemoteConfirm agentName={agentName} turnOn={ask} working={working} onAnswer={(yes) => (setAsk(null), yes && void window.aw.setRemote(agentId, ask).catch((e: Error) => flash(e.message)))} />}
      {qr && remote?.state === 'on' && (
        <Modal label={`Open ${agentName} on a phone`} className="confirm-dialog remote-confirm" onClose={() => setQr(false)}>
          <div className="cf-body">
            <b>Open {agentName} on a phone</b>
            <QrCode text={remote.link} />
            <p>Point the phone camera here.</p>
          </div>
        </Modal>
      )}
    </span>
  )
}
