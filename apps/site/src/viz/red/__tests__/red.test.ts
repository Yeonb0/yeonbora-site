import { describe, expect, it } from 'vitest'
import { avgLens, dropProb, dropText, parseSamples, redCaption } from '../red'

// 노트 예시 : SampleLen 100 -> 200 -> 50 -> 250 -> 100, w = 0.1
const Samples = [100, 200, 50, 250, 100]

describe('avgLens', () => {
  it('Avglen = (1 - w) Avglen + w × SampleLen, starting from the first sample', () => {
    const A = avgLens(Samples, 0.1)
    expect(A.slice(0, 3)).toEqual([100, 110, 104])
    expect(A[3]).toBeCloseTo(118.6, 9)
    expect(A[4]).toBeCloseTo(116.74, 9)
  })
  it('smoothing : Avglen stays far below the spike (250)', () => {
    expect(Math.max(...avgLens(Samples, 0.1))).toBeLessThan(120)
    expect(avgLens(Samples, 1)).toEqual(Samples)
  })
})

describe('dropProb', () => {
  it('0 up to min, rises between, 1 from max', () => {
    expect(dropProb(5, 5, 15)).toBe(0)
    expect(dropProb(3, 5, 15)).toBe(0)
    expect(dropProb(10, 5, 15)).toBe(0.5)
    expect(dropProb(15, 5, 15)).toBe(1)
    expect(dropProb(20, 5, 15)).toBe(1)
  })
})

describe('captions', () => {
  it('shows the note calculation', () => {
    const A = avgLens(Samples, 0.1)
    expect(redCaption(0, Samples, A, 0.1)).toBe('처음 Avglen = SampleLen = 100')
    expect(redCaption(1, Samples, A, 0.1)).toBe('(1 - 0.1) × 100 + 0.1 × 200 = 90 + 20 = 110')
    expect(redCaption(2, Samples, A, 0.1)).toBe('(1 - 0.1) × 110 + 0.1 × 50 = 99 + 5 = 104')
    expect(redCaption(4, Samples, A, 0.1)).toBe('(1 - 0.1) × 118.6 + 0.1 × 100 = 106.74 + 10 = 116.74')
  })
  it('says what happens to the packets', () => {
    expect(dropText(90, 100, 150)).toBe('min 아래 : drop 없음')
    expect(dropText(125, 100, 150)).toBe('min ~ max 사이 : drop 확률 50%')
    expect(dropText(150, 100, 150)).toBe('max 이상 : 모든 packet drop')
  })
})

describe('parseSamples', () => {
  it('reads numbers, clamps, keeps 2 ~ 8', () => {
    expect(parseSamples('100 200, 50')).toEqual([100, 200, 50])
    expect(parseSamples('100')).toEqual([100, 100])
    expect(parseSamples('a b')).toEqual([100, 200, 50, 250, 100])
    expect(parseSamples('1 2 3 4 5 6 7 8 9 10')).toHaveLength(8)
    expect(parseSamples('-5 900')).toEqual([0, 400])
  })
})
