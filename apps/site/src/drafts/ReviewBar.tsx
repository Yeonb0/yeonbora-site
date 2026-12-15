// 승인 / 반려 + 메모
// 단축키 (shortcuts.ts) : A 승인하고 다음, R 메모 칸으로, 메모 칸에서 Enter 반려하고 다음 · Esc 나오기
import { useEffect, useRef, useState } from 'react'
import { keyAct, memoAct } from './shortcuts'

interface Props {
  canWrite: boolean
  onReview: (status: 'approved' | 'rejected', note: string) => void
  current?: { status: 'approved' | 'rejected'; note: string }
  // 단축키로 기록한 뒤 다음 시안으로
  onAdvance?: () => void
}

export function ReviewBar({ canWrite, onReview, current, onAdvance }: Props) {
  const [note, setNote] = useState('')
  const Memo = useRef<HTMLTextAreaElement>(null)
  const send = (s: 'approved' | 'rejected') => {
    onReview(s, note.trim())
    setNote('')
  }
  // 창 단축키는 마지막 렌더의 send · onAdvance 를 쓴다
  const Latest = useRef({ send, onAdvance, canWrite })
  Latest.current = { send, onAdvance, canWrite }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const A = keyAct(e)
      const L = Latest.current
      if (!L.canWrite || (A !== 'approve' && A !== 'reject')) return
      e.preventDefault()
      if (A === 'approve') {
        L.send('approved')
        L.onAdvance?.()
      } else Memo.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const onMemoKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const A = memoAct({ key: e.key, shiftKey: e.shiftKey, isComposing: e.nativeEvent.isComposing })
    if (A === 'send') {
      e.preventDefault()
      send('rejected')
      e.currentTarget.blur()
      onAdvance?.()
    } else if (A === 'leave') e.currentTarget.blur()
  }
  return (
    <div className="review-bar">
      {!canWrite && <p className="notice">기록할 수 없음</p>}
      {current && (
        <p className={`review-now ${current.status}`}>
          {current.status === 'approved' ? '승인' : '반려'}
          {current.note ? ` · ${current.note}` : ''}
        </p>
      )}
      <textarea ref={Memo} rows={1} placeholder="메모 (Enter : 반려하고 다음 · Shift+Enter : 줄 바꿈)" value={note} disabled={!canWrite} onChange={(e) => setNote(e.currentTarget.value)} onKeyDown={onMemoKey} />
      <div className="review-buttons">
        <button type="button" data-act="rejected" disabled={!canWrite} onClick={() => send('rejected')}>
          반려 <kbd>R</kbd>
        </button>
        <button type="button" data-act="approved" disabled={!canWrite} onClick={() => send('approved')}>
          승인 <kbd>A</kbd>
        </button>
      </div>
      <p className="keys-hint">
        <kbd>←</kbd> <kbd>→</kbd> 넘기기 · <kbd>A</kbd> 승인하고 다음 · <kbd>R</kbd> 반려 메모 쓰고 <kbd>Enter</kbd> 반려하고 다음
      </p>
    </div>
  )
}
