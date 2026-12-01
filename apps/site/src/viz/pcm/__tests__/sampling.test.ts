import { describe, expect, it } from 'vitest'
import { aliasFreq, analog, bitRate, bitsFor, nyquistSamples, pcmSamples, quantize, reconstruction, toCode } from '../sampling'

describe('quantize', () => {
  it('maps a value to the middle (X.5) of its level and reports the error', () => {
    expect(quantize(3.2, 8)).toMatchObject({ level: 3, value: 3.5 })
    expect(quantize(3.2, 8).error).toBeCloseTo(0.3)
    expect(quantize(5.9, 8).error).toBeCloseTo(-0.4)
  })
  it('clamps to the first and last level', () => {
    expect(quantize(-0.4, 8).level).toBe(0)
    expect(quantize(8, 8).level).toBe(7)
  })
})

describe('encoding', () => {
  it('L levels need log2 L bits', () => {
    expect([2, 4, 8, 16].map(bitsFor)).toEqual([1, 2, 3, 4])
  })
  it('level number becomes a fixed width bit pattern', () => {
    expect(toCode(5, 8)).toBe('101')
    expect(toCode(1, 16)).toBe('0001')
  })
  it('bit rate = sampling rate x n_b', () => {
    expect(bitRate(8000, 256)).toBe(64000)
    expect(bitRate(10, 8)).toBe(30)
  })
})

describe('pcmSamples', () => {
  it('every sample has |error| <= 0.5 and a code of n_b bits', () => {
    for (const L of [4, 8, 16]) {
      const S = pcmSamples(L, 10)
      expect(S).toHaveLength(10)
      for (const s of S) {
        expect(Math.abs(s.error)).toBeLessThanOrEqual(0.5 + 1e-9)
        expect(s.code).toHaveLength(bitsFor(L))
        expect(s.value).toBe(s.level + 0.5)
        expect(s.pam).toBeGreaterThan(0)
        expect(s.pam).toBeLessThan(L)
      }
    }
  })
  it('more levels give a smaller worst error in level units relative to the range', () => {
    const Worst = (L: number) => Math.max(...pcmSamples(L, 12).map((s) => Math.abs(s.error))) / L
    expect(Worst(16)).toBeLessThan(Worst(4))
  })
  it('times are inside 0..1 and increasing', () => {
    const T = pcmSamples(8, 6).map((s) => s.t)
    expect(T[0]).toBeGreaterThan(0)
    expect(T.at(-1)!).toBeLessThan(1)
    expect([...T].sort((a, b) => a - b)).toEqual(T)
    expect(Math.abs(analog(0.3))).toBeLessThan(1)
  })
})

describe('nyquist', () => {
  it('fs >= 2f keeps the frequency, less aliases to a lower one', () => {
    expect(aliasFreq(1, 4)).toBe(1)
    expect(aliasFreq(1, 2)).toBe(1)
    expect(aliasFreq(1, 0.75)).toBeCloseTo(0.25)
    expect(aliasFreq(1, 1.5)).toBeCloseTo(-0.5)
    expect(aliasFreq(1, 1)).toBeCloseTo(0)
  })
  it('sample count follows fs over the window', () => {
    expect(nyquistSamples(2, 4)).toHaveLength(9)
    expect(nyquistSamples(0.75, 4)).toHaveLength(4)
  })
  it('reconstruction passes through every sample (undersampled too)', () => {
    for (const ratio of [0.75, 1.5, 2, 4]) {
      const R = reconstruction(ratio)
      for (const s of nyquistSamples(ratio, 4)) expect(R(s.t)).toBeCloseTo(s.v, 6)
    }
  })
  it('reconstruction equals the original only when sampled fast enough', () => {
    const Ts = [0.1, 0.37, 0.8, 1.3, 2.9]
    const Same = (ratio: number) => Ts.every((t) => Math.abs(reconstruction(ratio)(t) - reconstruction(100)(t)) < 1e-6)
    expect(Same(4)).toBe(true)
    expect(Same(2)).toBe(true)
    expect(Same(0.75)).toBe(false)
  })
})
