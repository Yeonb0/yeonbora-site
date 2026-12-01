import { describe, expect, it } from 'vitest'
import { ofdmParams, pilotRows } from '../ofdm'

describe('ofdmParams', () => {
  it('40MHz short GI 64QAM 5/6 : 노트의 150Mbps, 4 spatial 이면 600Mbps', () => {
    const P = ofdmParams({ bandwidth: 40, gi: 'short', streams: 1 })
    expect(P).toMatchObject({ subcarriers: 114, data: 108, pilot: 8, symbolUs: 3.2, giUs: 0.4, bitsPerCell: 6 })
    expect(P.symbolsPerSec).toBe(277777)
    expect(P.rateMbps).toBe(150)
    expect(ofdmParams({ bandwidth: 40, gi: 'short', streams: 4 }).rateMbps).toBe(600)
  })

  it('20MHz : subcarrier 56 = data 52 + pilot 4, short GI 72.2 · long GI 65', () => {
    const P = ofdmParams({ bandwidth: 20, gi: 'short', streams: 1 })
    expect(P).toMatchObject({ subcarriers: 56, data: 52, pilot: 4 })
    expect(P.rateMbps).toBe(72.2)
    const L = ofdmParams({ bandwidth: 20, gi: 'long', streams: 1 })
    expect(L.giUs).toBe(0.8)
    expect(L.rateMbps).toBe(65)
  })

  it('40MHz 가 20MHz 의 2배보다 살짝 더 많이 전송', () => {
    const A = ofdmParams({ bandwidth: 20, gi: 'short', streams: 1 }).rateMbps
    const B = ofdmParams({ bandwidth: 40, gi: 'short', streams: 1 }).rateMbps
    expect(B).toBeGreaterThan(A * 2)
  })

  it('short GI 가 long GI 보다 많이 전송', () => {
    const S = ofdmParams({ bandwidth: 40, gi: 'short', streams: 1 }).rateMbps
    const L = ofdmParams({ bandwidth: 40, gi: 'long', streams: 1 }).rateMbps
    expect(S).toBeGreaterThan(L)
  })
})

describe('pilotRows', () => {
  it('pilot 줄은 개수만큼, 겹치지 않고 고르게 퍼진다', () => {
    const R = pilotRows(56, 4)
    expect(R).toHaveLength(4)
    expect(new Set(R).size).toBe(4)
    expect(R.every((r) => r >= 0 && r < 56)).toBe(true)
    expect(R).toEqual([...R].sort((a, b) => a - b))
    expect(pilotRows(114, 8)).toHaveLength(8)
  })
})
