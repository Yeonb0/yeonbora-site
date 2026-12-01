import { describe, expect, it } from 'vitest'
import { composite, peak } from '../domain'

describe('composite signal', () => {
  const Parts = [{ f: 1, a: 1 }, { f: 3, a: 0.5 }]
  it('is the sum of its sine parts', () => {
    expect(composite(Parts, 0)).toBeCloseTo(0)
    expect(composite(Parts, 0.25)).toBeCloseTo(1 + 0.5 * Math.sin((3 * Math.PI) / 2))
  })
  it('one part is a plain sine', () => {
    expect(composite([{ f: 2, a: 0.7 }], 0.125)).toBeCloseTo(0.7)
  })
  it('peak is the sum of amplitudes', () => {
    expect(peak(Parts)).toBeCloseTo(1.5)
    expect(peak([])).toBe(0)
  })
})
