import { describe, expect, it } from 'vitest'
import { valueAt } from '../../token-bucket/bucket'
import { leakyBucket, leakyCaptions } from '../leaky'

// 노트 그림 : burst 12 Mbps (0 ~ 2 s) 와 2 Mbps (7 ~ 10 s) 가 일정한 3 Mbps 로 나간다
const Segs = [
  { from: 0, to: 2, rate: 12 },
  { from: 7, to: 10, rate: 2 },
]

describe('leakyBucket', () => {
  const S = leakyBucket(Segs, 3, 10)
  it('the bucket fills during the burst, then drains at the fixed rate', () => {
    expect(valueAt(S, 2, 'backlog')).toBeCloseTo(18, 6)
    expect(valueAt(S, 7, 'backlog')).toBeCloseTo(3, 6)
    expect(valueAt(S, 10, 'backlog')).toBeCloseTo(0, 6)
  })
  it('output is the fixed rate the whole time (no burst gets through)', () => {
    expect(Math.max(...S.map((s) => s.out))).toBeLessThanOrEqual(3 + 1e-9)
    expect(S.slice(1, -1).every((s) => Math.abs(s.out - 3) < 1e-6)).toBe(true)
  })
  it('total in equals total out (30 Mb)', () => {
    const Out = S.slice(1).reduce((a, s) => a + s.out * 0.01, 0)
    expect(Out).toBeCloseTo(30, 4)
  })
  it('output slows down when the bucket is already empty and input is below the rate', () => {
    const T = leakyBucket([{ from: 0, to: 5, rate: 1 }], 3, 5)
    expect(T.slice(1).every((s) => Math.abs(s.out - 1) < 1e-6)).toBe(true)
  })
})

describe('leakyCaptions', () => {
  it('one line per input interval, then the summary', () => {
    const C = leakyCaptions(Segs, 3, 10)
    expect(C.map((c) => c.t)).toEqual([0, 2, 7, 10, 10])
    expect(C[1].text).toBe('0 ~ 2 s : 12 Mbps 들어옴, 3 Mbps 나감 → 18 Mb 쌓임')
    expect(C[2].text).toBe('2 ~ 7 s : 들어옴 없음, 3 Mbps 나감 → 3 Mb 쌓임')
    expect(C[3].text).toBe('7 ~ 10 s : 2 Mbps 들어옴, 3 Mbps 나감 → 0 Mb 쌓임')
    expect(C[4].text).toBe('들어오는 건 들쭉날쭉, 나가는 건 3 Mbps 일정')
  })
})
