import { describe, expect, it } from 'vitest'
import { parseRequests, schedule } from '../sched'

const Q = [98, 183, 37, 122, 14, 124, 65, 67]

describe('schedule', () => {
  it('SSTF : 53 에서 시작하면 총 236 트랙을 움직인다', () => {
    const R = schedule(53, Q, 'sstf', { max: 199 })
    expect(R.order).toEqual([65, 67, 37, 14, 98, 122, 124, 183])
    expect(R.total).toBe(236)
  })
  it('SCAN (큰 쪽으로 먼저) : 끝까지 갔다가 돌아온다', () => {
    const R = schedule(53, Q, 'scan', { max: 199, dir: 1 })
    expect(R.order).toEqual([65, 67, 98, 122, 124, 183, 37, 14])
    expect(R.total).toBe(146 + 185)
  })
  it('C-SCAN : 복귀 거리는 세지 않는다', () => {
    const R = schedule(53, Q, 'cscan', { max: 199, dir: 1 })
    expect(R.order).toEqual([65, 67, 98, 122, 124, 183, 14, 37])
    expect(R.total).toBe(146 + 37)
    expect(R.steps.some((s) => s.jump)).toBe(true)
  })
  it('모든 요청을 한 번씩 처리한다', () => {
    for (const P of ['sstf', 'scan', 'cscan'] as const) expect([...schedule(53, Q, P, { max: 199 }).order].sort((a, b) => a - b)).toEqual([...Q].sort((a, b) => a - b))
  })
  it('기아 : SSTF 는 헤드 근처에 계속 도착하는 요청을 먼저 처리해 먼 183 이 밀린다', () => {
    const R = schedule(53, Q, 'sstf', { max: 199, arrivals: 4 })
    const Arrived = R.steps.filter((s) => s.arrived !== undefined).length
    expect(Arrived).toBe(4)
    expect(R.order).toHaveLength(Q.length + 4)
    // 183 은 맨 마지막
    expect(R.order.at(-1)).toBe(183)
  })
  it('기아 : SCAN 은 뒤쪽에 도착한 요청을 다음 훑기로 미룬다', () => {
    const R = schedule(53, Q, 'scan', { max: 199, dir: 1, arrivals: 3 })
    // 183 이 새로 도착한 요청들보다 먼저 처리된다
    expect(R.order.indexOf(183)).toBeLessThan(R.order.length - 3)
  })
  it('시작 위치와 같은 트랙의 요청은 이동 없이 처리', () => {
    expect(schedule(10, [10], 'sstf', { max: 50 }).total).toBe(0)
  })
  it('요청 문자열을 읽는다', () => {
    expect(parseRequests('98, 183  37,abc,300', 199)).toEqual([98, 183, 37])
  })
})
