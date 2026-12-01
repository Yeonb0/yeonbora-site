import { describe, expect, it } from 'vitest'
import { canDetect, frameTimeUs, geometry, minFrameBits } from '../minframe'

describe('note example : 10 Mbps, max propagation 25.6 us', () => {
  it('round trip is 51.2 us and the minimum frame is 512 bit = 64 byte', () => {
    expect(2 * 25.6).toBeCloseTo(51.2)
    expect(minFrameBits(10, 25.6)).toBeCloseTo(512)
    expect(minFrameBits(10, 25.6) / 8).toBeCloseTo(64)
  })

  it('T_fr = frame size / bandwidth', () => {
    expect(frameTimeUs(512, 10)).toBeCloseTo(51.2)
    expect(frameTimeUs(1000, 10)).toBeCloseTo(100)
  })
})

describe('canDetect : T >= 2 x Tp', () => {
  it('exactly at the minimum frame the sender can still detect', () => {
    expect(canDetect(51.2, 25.6)).toBe(true)
    expect(canDetect(frameTimeUs(512, 10), 25.6)).toBe(true)
  })
  it('a shorter frame finishes before the collision comes back', () => {
    expect(canDetect(frameTimeUs(480, 10), 25.6)).toBe(false)
    expect(canDetect(frameTimeUs(64, 10), 25.6)).toBe(false)
  })
})

describe('geometry', () => {
  it('B starts just before A\'s first bit arrives and the collision reaches A at 2 Tp', () => {
    const G = geometry(25.6, 51.2)
    expect(G.collideAt).toBeCloseTo(25.6)
    expect(G.returnAt).toBeCloseTo(51.2)
    expect(G.aEnd).toBeCloseTo(51.2)
    expect(G.detect).toBe(true)
  })
  it('detect is false when A ends first', () => {
    const G = geometry(25.6, 30)
    expect(G.aEnd).toBe(30)
    expect(G.returnAt).toBeCloseTo(51.2)
    expect(G.detect).toBe(false)
  })
})
