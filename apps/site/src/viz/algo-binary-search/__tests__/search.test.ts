import { describe, expect, it } from 'vitest'
import { frameTextProblems } from '../../grammar/frame'
import { chipWidth } from '../../grammar/PointerChip'
import { layout } from '../layout'
import { cellState, frames, midCol } from '../search'

const A = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 81, 91]

describe('이분 탐색 단계', () => {
  it('72 : 비교와 이동을 나눈 8단계, 마지막이 찾음', () => {
    const F = frames(A, 72)
    expect(F.map((f) => f.name)).toEqual(['시작', 'mid 5 확인', 'lo 이동', 'mid 8 확인', 'lo 이동', 'mid 10 확인', 'hi 이동', '찾음'])
    expect(F.map((f) => f.lead)).toEqual([null, 'cell', 'lo', 'cell', 'lo', 'cell', 'hi', 'cell'])
    expect(F.at(-1)).toMatchObject({ mid: 9, cmp: 4, end: 'found' })
    expect(F.at(-1)!.hud).toEqual([['찾는 값', 72], ['비교 횟수', 4], ['남은 후보', '1칸'], ['최악 비교', 4]])
  })
  it('target 40 ends with no candidates', () => {
    const F = frames(A, 40)
    const End = F.at(-1)!
    expect(End).toMatchObject({ lo: 7, hi: 6, end: 'none', name: '없음' })
    expect(A.every((_, i) => cellState(End, i) === 'gone')).toBe(true)
    expect(End.body).toBe('후보가 없다. 40은 6번 칸과 7번 칸 사이에 들어갈 값이다.')
  })
  it('맨 앞 · 맨 끝', () => {
    expect(frames(A, 2).filter((f) => f.mid >= 0).map((f) => f.mid)).toEqual([5, 2, 0])
    expect(frames(A, 91).filter((f) => f.mid >= 0).map((f) => f.mid)).toEqual([5, 8, 10, 11])
  })
  it('모든 단계에 name · title · body · changes · hud', () => {
    for (const T of [72, 23, 40, 2, 91]) for (const f of frames(A, T)) expect(frameTextProblems(f), `${T} ${f.name}`).toEqual([])
  })
  it('해라체 · 꾸밈말 없는 문장 (2026-12-10 관리자)', () => {
    for (const T of [72, 40]) for (const f of frames(A, T)) expect(`${f.title} ${f.body}`).not.toMatch(/요[.?]?(\s|$)|그러면|수밖에/)
    const F = frames(A, 72)
    expect(F[1].title).toBe('5번 칸 23 확인')
    expect(F[1].body).toBe('23 < 72 이므로 0 ~ 5번 칸에는 72가 없다.')
    expect(F[2]).toMatchObject({ title: 'lo = 6', body: '6 ~ 11번 칸이 남았다.' })
    expect(F[5].body).toBe('81 > 72 이므로 10 ~ 11번 칸에는 72가 없다.')
    expect(F.at(-1)!.body).toBe('비교 4번. 12칸이면 최악이어도 4번이다.')
    expect(F[2].changes).toEqual(['lo : 6', '후보 범위 : 6 ~ 11 (6칸)'])
  })
  it('칸 상태 : 비교 칸은 주인공, 범위 밖은 버려짐, 찾은 칸', () => {
    const F = frames(A, 72)
    expect(cellState(F[1], 5)).toBe('lead')
    expect(cellState(F[2], 5)).toBe('gone')
    expect(cellState(F[2], 6)).toBe('cand')
    expect(cellState(F.at(-1)!, 9)).toBe('found')
  })
  it('숨은 mid 는 마지막 비교 칸에 머문다', () => {
    const F = frames(A, 72)
    expect(midCol(F, 0)).toBe(5)
    expect(midCol(F, 2)).toBe(5)
  })
})

describe('배치', () => {
  it('chip x stays inside stage', () => {
    for (const W of [320, 640, 800]) {
      const L = layout(W, A.length)
      expect(L.cx(0) - chipWidth('mid') / 2, `${W}`).toBeGreaterThanOrEqual(0)
      expect(L.cx(11) + chipWidth('mid') / 2, `${W}`).toBeLessThanOrEqual(W)
    }
  })
  it('360 px 화면에서도 칸 숫자가 칸 안에 들어간다', () => {
    const L = layout(320, A.length)
    // 두 자리 숫자 폭 ≈ 글자 크기 1.2 배
    expect(L.font * 1.2).toBeLessThanOrEqual(L.c)
  })
})
