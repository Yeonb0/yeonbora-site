import { describe, expect, it } from 'vitest'
import { carrier, constellation, pskSymbols } from '../psk'

describe('psk', () => {
  it('BPSK : 0 -> 0 deg, 1 -> 180 deg', () => {
    expect(pskSymbols('bpsk', '01').map((s) => s.phase)).toEqual([0, 180])
  })
  it('QPSK : 00 01 10 11 -> 45 135 -45 -135 deg', () => {
    expect(pskSymbols('qpsk', '00011011').map((s) => [s.code, s.phase])).toEqual([['00', 45], ['01', 135], ['10', -45], ['11', -135]])
  })
  it('QPSK sends the same bits in half the symbols', () => {
    expect(pskSymbols('bpsk', '00011011')).toHaveLength(8)
    expect(pskSymbols('qpsk', '00011011')).toHaveLength(4)
    expect(pskSymbols('qpsk', '000')).toHaveLength(1)
  })
  it('carrier keeps amplitude 1 and shifts only the phase', () => {
    expect(carrier(0, 0)).toBeCloseTo(1)
    expect(carrier(180, 0)).toBeCloseTo(-1)
    expect(carrier(180, 0.3)).toBeCloseTo(-carrier(0, 0.3))
    expect(carrier(45, 0.25)).toBeCloseTo(Math.cos(Math.PI / 2 + Math.PI / 4))
  })
  it('constellation point sits on the unit circle at the phase angle', () => {
    const P = constellation(135)
    expect(P.x).toBeCloseTo(-Math.SQRT1_2)
    expect(P.y).toBeCloseTo(Math.SQRT1_2)
  })
})
