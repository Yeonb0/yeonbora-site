import { describe, expect, it } from 'vitest'
import { delayParts, fmtMs, timeline } from '../delay'

const Base = { sizeKbit: 12, bandwidthMbps: 10, distanceKm: 600, speedKmPerSec: 200000, queuingMs: 2, processingMs: 1 }

describe('delayParts', () => {
  it('transmission = message size / bandwidth', () => {
    expect(delayParts(Base).transmission).toBeCloseTo(1.2)
  })
  it('propagation = distance / propagation speed', () => {
    expect(delayParts(Base).propagation).toBeCloseTo(3)
  })
  it('Delay = transmission + propagation + queuing + processing', () => {
    expect(delayParts(Base).total).toBeCloseTo(7.2)
  })
  it('bandwidth 에 반비례 (transmission), 거리에 비례 (propagation)', () => {
    expect(delayParts({ ...Base, bandwidthMbps: 20 }).transmission).toBeCloseTo(0.6)
    expect(delayParts({ ...Base, distanceKm: 1200 }).propagation).toBeCloseTo(6)
    // 거리는 transmission 에 영향 없고 bandwidth 는 propagation 에 영향 없음
    expect(delayParts({ ...Base, distanceKm: 1200 }).transmission).toBeCloseTo(1.2)
    expect(delayParts({ ...Base, bandwidthMbps: 20 }).propagation).toBeCloseTo(3)
  })
})

describe('timeline : 송신 쪽은 processing → queuing → transmission 순으로 쌓인다', () => {
  it('첫 bit 출발 · 마지막 bit 출발 · 첫 bit 도착 · 마지막 bit 도착', () => {
    const T = timeline(delayParts(Base))
    expect(T.queueStart).toBeCloseTo(1)
    expect(T.sendStart).toBeCloseTo(3)
    expect(T.sendEnd).toBeCloseTo(4.2)
    expect(T.firstArrive).toBeCloseTo(6)
    expect(T.lastArrive).toBeCloseTo(7.2)
  })
  it('마지막 bit 도착 시각 = total', () => {
    const P = delayParts({ ...Base, queuingMs: 0, processingMs: 0 })
    expect(timeline(P).lastArrive).toBeCloseTo(P.total)
  })
})

describe('fmtMs', () => {
  it('소수 둘째 자리까지, 끝 0 은 뗀다', () => {
    expect(fmtMs(1.2)).toBe('1.2')
    expect(fmtMs(3)).toBe('3')
    expect(fmtMs(7.2000000001)).toBe('7.2')
    expect(fmtMs(0.125)).toBe('0.13')
  })
})
