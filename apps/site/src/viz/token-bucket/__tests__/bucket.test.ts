import { describe, expect, it } from 'vitest'
import { levelAt, minBucket, stepPoints, tokenBucket, tokenCaptions, type Seg } from '../bucket'

// 노트 예시 : r = 15 kbps, 입력 traffic (ms · kbps)
const Segs: Seg[] = [
  { from: 10, to: 30, rate: 40 },
  { from: 30, to: 40, rate: 50 },
  { from: 40, to: 60, rate: 10 },
  { from: 60, to: 100, rate: 20 },
]

describe('tokenCaptions', () => {
  it('follows the note : 사용 X, 필요 bit per interval, 총 950', () => {
    const C = tokenCaptions(Segs, 15, 100, 950)
    expect(C.map((c) => c.t)).toEqual([0, 10, 30, 40, 60, 100, 100])
    expect(C[1].text).toBe('0 ~ 10ms : 사용 X')
    expect(C[2].text).toBe('10 ~ 30ms : 40 - 15 = 25 × 20 = 500 bit 필요')
    expect(C[3].text).toBe('30 ~ 40ms : 50 - 15 = 35 × 10 = 350 bit 필요')
    expect(C[4].text).toBe('40 ~ 60ms : 10 - 15 = -5 × 20 = -100 bit (얻음)')
    expect(C[5].text).toBe('60 ~ 100ms : 20 - 15 = 5 × 40 = 200 bit 필요')
    expect(C[6].text).toBe('500 + 350 - 100 + 200 = 총 950 bits 필요')
  })
})

describe('minBucket', () => {
  it('is 950 bits for the note example', () => {
    expect(minBucket(Segs, 15, 100)).toBe(950)
  })
  it('is 0 when the input never exceeds r', () => {
    expect(minBucket([{ from: 0, to: 50, rate: 10 }], 15, 50)).toBe(0)
  })
})

describe('tokenBucket', () => {
  it('starts full and ends empty with a 950 bit bucket, no delay', () => {
    const S = tokenBucket(Segs, 15, 950, 100)
    expect(S[0].level).toBe(950)
    expect(levelAt(S, 10)).toBe(950)
    expect(levelAt(S, 30)).toBe(450)
    expect(levelAt(S, 40)).toBe(100)
    expect(levelAt(S, 60)).toBe(200)
    expect(S.at(-1)?.level).toBe(0)
    expect(Math.max(...S.map((s) => s.backlog))).toBe(0)
  })
  it('a smaller bucket delays traffic', () => {
    const S = tokenBucket(Segs, 15, 600, 100)
    expect(Math.max(...S.map((s) => s.backlog))).toBeGreaterThan(0)
  })
  it('tokens never exceed the bucket size', () => {
    const S = tokenBucket([{ from: 0, to: 100, rate: 0 }], 15, 200, 100)
    expect(Math.max(...S.map((s) => s.level))).toBe(200)
  })
})

describe('stepPoints', () => {
  it('draws the input as steps and cuts at the cursor', () => {
    expect(stepPoints(Segs, 100, 100).slice(0, 6)).toEqual([[0, 0], [10, 0], [10, 40], [30, 40], [30, 50], [40, 50]])
    expect(stepPoints(Segs, 100, 35).at(-1)).toEqual([35, 50])
    expect(stepPoints(Segs, 100, 0)).toEqual([])
  })
})
