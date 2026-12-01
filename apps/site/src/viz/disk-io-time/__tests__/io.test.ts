import { describe, expect, it } from 'vitest'
import { indexOf, plan, trackOf, underHead } from '../io'

describe('plan', () => {
  it('책 그림 40.3 : 30 번에서 11 번을 읽으면 탐색 3 칸 뒤 9 번이 지나가고 2 칸을 더 기다린다', () => {
    const P = plan(30, 11)
    expect(P.seek).toBe(3)
    expect(underHead(30, 3)).toBe(9)
    expect(P.wait).toBe(2)
    expect(P.total).toBe(6)
  })
  it('같은 트랙 같은 섹터는 전송 한 칸뿐', () => {
    expect(plan(30, 30)).toMatchObject({ seek: 0, wait: 0, total: 1 })
  })
  it('방금 지나친 섹터는 거의 한 바퀴를 기다린다', () => {
    // 같은 트랙에서 30 (인덱스 6) 의 바로 앞 섹터 29 (인덱스 5)
    expect(plan(30, 29).wait).toBe(11)
  })
  it('장면은 시작 + 칸마다 하나이고 마지막은 전송', () => {
    const P = plan(30, 11)
    expect(P.frames).toHaveLength(P.total + 1)
    expect(P.frames[0].phase).toBe('start')
    expect(P.frames.at(-1)?.phase).toBe('transfer')
    expect(P.frames.map((f) => f.phase)).toEqual(['start', 'seek', 'seek', 'seek', 'rotation', 'rotation', 'transfer'])
  })
  it('탐색 중 암이 목표 트랙으로 차츰 이동', () => {
    const A = plan(30, 11).frames.map((f) => f.arm)
    expect(A[0]).toBe(2)
    expect(A[3]).toBe(0)
    expect(A[1]).toBeGreaterThan(A[2])
  })
  it('트랙 · 인덱스', () => {
    expect([trackOf(0), trackOf(23), trackOf(24)]).toEqual([0, 1, 2])
    expect(indexOf(35)).toBe(11)
  })
  it('트랙당 · 안정화 시간 조절', () => {
    expect(plan(30, 11, 2, 0).seek).toBe(4)
  })
})
