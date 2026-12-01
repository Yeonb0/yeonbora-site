import { describe, expect, it } from 'vitest'
import { reservationScenes } from '../reservation'

describe('reservationScenes', () => {
  it('note picture : stations 1, 3, 4 mark 1 → data slots, then back to reservation', () => {
    const S = reservationScenes([true, false, true, true, false])
    expect(S.map((s) => s.kind)).toEqual(['start', 'mark', 'skip', 'mark', 'mark', 'skip', 'data', 'data', 'data', 'back'])
    expect(S[1]).toMatchObject({ cur: 0, marks: [0] })
    expect(S[5].marks).toEqual([0, 2, 3])
    expect(S[8]).toMatchObject({ cur: 3, assigned: [0, 2, 3] })
    expect(S.at(-1)).toMatchObject({ marks: [], assigned: [] })
  })

  it('nobody has data : all zeros and straight back to reservation', () => {
    const S = reservationScenes([false, false, false, false, false])
    expect(S.map((s) => s.kind)).toEqual(['start', 'skip', 'skip', 'skip', 'skip', 'skip', 'back'])
  })

  it('data slots are given in station order', () => {
    const S = reservationScenes([true, true, true, true, true])
    expect(S.filter((s) => s.kind === 'data').map((s) => s.cur)).toEqual([0, 1, 2, 3, 4])
  })
})
