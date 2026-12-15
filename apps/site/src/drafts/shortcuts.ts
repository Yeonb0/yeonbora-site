// 작업대 단축키 (2026-12-15 관리자 "승인이랑 넘기는 걸 단축키로")
// ← → : 이전 / 다음 시안, A : 승인하고 다음, R : 반려 메모 칸으로 (메모 칸에서 Enter : 반려하고 다음, Esc : 칸에서 나오기)
// 글을 쓰는 칸 · 고르기 상자에 있을 때와 Ctrl · Alt · Meta 를 누른 때는 아무것도 하지 않는다
export type KeyAct = 'prev' | 'next' | 'approve' | 'reject'

interface Key {
  key: string
  code?: string
  ctrlKey?: boolean
  altKey?: boolean
  metaKey?: boolean
  repeat?: boolean
  target?: EventTarget | null
}

export function isTyping(t: EventTarget | null | undefined): boolean {
  const El = t as { tagName?: string; isContentEditable?: boolean } | null | undefined
  if (!El) return false
  return El.isContentEditable === true || ['INPUT', 'TEXTAREA', 'SELECT'].includes(El.tagName ?? '')
}

export function keyAct(e: Key): KeyAct | null {
  if (e.ctrlKey || e.altKey || e.metaKey || isTyping(e.target)) return null
  if (e.key === 'ArrowLeft') return 'prev'
  if (e.key === 'ArrowRight') return 'next'
  if (e.repeat) return null
  // 한글 입력 상태에서도 되게 자판 자리 (code) 로 본다 : A = ㅁ, R = ㄱ
  if (e.code === 'KeyA' || e.key.toLowerCase() === 'a') return 'approve'
  if (e.code === 'KeyR' || e.key.toLowerCase() === 'r') return 'reject'
  return null
}

// 메모 칸 안 : Enter (Shift · 한글 조합 중 아님) 는 반려하고 다음, Esc 는 칸에서 나오기
export function memoAct(e: { key: string; shiftKey?: boolean; isComposing?: boolean }): 'send' | 'leave' | null {
  if (e.isComposing) return null
  if (e.key === 'Enter' && !e.shiftKey) return 'send'
  if (e.key === 'Escape') return 'leave'
  return null
}
