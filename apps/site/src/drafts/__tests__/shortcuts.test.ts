import { describe, expect, it } from 'vitest'
import { keyAct, memoAct } from '../shortcuts'

describe('작업대 단축키', () => {
  it('← → 는 넘기기, A 는 승인, R 는 반려 (대문자 · 한글 입력 상태도)', () => {
    expect(keyAct({ key: 'ArrowLeft' })).toBe('prev')
    expect(keyAct({ key: 'ArrowRight' })).toBe('next')
    expect(keyAct({ key: 'a', code: 'KeyA' })).toBe('approve')
    expect(keyAct({ key: 'A', code: 'KeyA' })).toBe('approve')
    expect(keyAct({ key: 'ㅁ', code: 'KeyA' })).toBe('approve')
    expect(keyAct({ key: 'Process', code: 'KeyR' })).toBe('reject')
    expect(keyAct({ key: 'b', code: 'KeyB' })).toBeNull()
  })
  it('글 쓰는 칸 · 고르기 상자 · Ctrl 조합 · 누르고 있기에는 반응하지 않는다', () => {
    for (const tagName of ['INPUT', 'TEXTAREA', 'SELECT']) expect(keyAct({ key: 'a', code: 'KeyA', target: { tagName } as never })).toBeNull()
    expect(keyAct({ key: 'ArrowRight', target: { tagName: 'DIV', isContentEditable: true } as never })).toBeNull()
    expect(keyAct({ key: 'a', code: 'KeyA', ctrlKey: true })).toBeNull()
    expect(keyAct({ key: 'r', code: 'KeyR', metaKey: true })).toBeNull()
    expect(keyAct({ key: 'a', code: 'KeyA', repeat: true })).toBeNull()
    expect(keyAct({ key: 'ArrowRight', target: { tagName: 'BUTTON' } as never })).toBe('next')
  })
  it('메모 칸 : Enter 는 보내기, Shift+Enter · 한글 조합 중은 그대로, Esc 는 나오기', () => {
    expect(memoAct({ key: 'Enter' })).toBe('send')
    expect(memoAct({ key: 'Enter', shiftKey: true })).toBeNull()
    expect(memoAct({ key: 'Enter', isComposing: true })).toBeNull()
    expect(memoAct({ key: 'Escape' })).toBe('leave')
  })
})
