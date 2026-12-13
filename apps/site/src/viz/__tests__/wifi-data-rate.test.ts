// 802.11n Data rate 계산 판 (원본 case-study-wi-fi img_11) : 장면 · 자리 규칙과 원본 글줄
import { describe, expect, it } from 'vitest'
import { boardText, itemAt } from '../board'
import { DataRate, DataRateNotes, Qam } from '../wifi-data-rate/board'

describe('wifi-data-rate 판', () => {
  it.each([
    ['DataRate', DataRate],
    ['Qam', Qam],
  ] as const)('%s : id 는 겹치지 않고 자리는 판 안', (_n, B) => {
    expect(new Set(B.items.map((i) => i.id)).size).toBe(B.items.length)
    for (const it of B.items)
      for (let k = 0; k < DataRate.scenes; k++) {
        const S = itemAt(it, k)
        expect(S.x).toBeGreaterThanOrEqual(0)
        expect(S.x).toBeLessThanOrEqual(B.w)
        expect(S.y).toBeGreaterThanOrEqual(0)
        expect(S.y).toBeLessThanOrEqual(B.h)
      }
  })

  it('장면마다 새로 보이는 것이 있다', () => {
    for (let k = 0; k < DataRate.scenes; k++) expect(DataRate.items.some((i) => i.from === k)).toBe(true)
  })

  it('원본 계산 : 6 x (5/6) x 108 = 540 bits, 540 x 277,777 = 150Mbps', () => {
    const End = boardText(DataRate, DataRate.scenes - 1)
    expect(End).toContain('= 540 bits')
    expect(End).toContain('277,777')
    expect(End).toContain('= 150Mbps')
    expect(boardText(DataRate, 0)).not.toContain('Coding')
    expect(boardText(DataRate, 2)).not.toContain('540')
  })

  it('장면 설명은 장면 수만큼, 빈 줄 없이', () => {
    expect(DataRateNotes.length).toBe(DataRate.scenes)
    for (const N of DataRateNotes) expect(N.trim().length).toBeGreaterThan(0)
  })

  it('성상도는 8 × 8 점', () => {
    const D = Qam.items.find((i) => i.id === 'q-dots')!.d!
    expect(D.match(/M/g)!.length).toBe(64 * 2)
  })
})
