import { describe, expect, it } from 'vitest'
import { backoffRounds, backoffScenes, KMax, rng } from '../backoff'

describe('rng', () => {
  it('same seed gives the same sequence, values are in [0, 1)', () => {
    const A = rng(7)
    const B = rng(7)
    const Xs = Array.from({ length: 20 }, () => A())
    expect(Xs).toEqual(Array.from({ length: 20 }, () => B()))
    expect(Xs.every((x) => x >= 0 && x < 1)).toBe(true)
    expect(rng(8)()).not.toBe(rng(7)())
  })
})

describe('backoffRounds', () => {
  it('K counts up from 1 and the range is 0 ~ 2^K-1', () => {
    const R = backoffRounds(4, 3)
    expect(R.Rounds.map((r) => r.k)).toEqual([1, 2, 3, 4])
    expect(R.Rounds.map((r) => r.max)).toEqual([1, 3, 7, 15])
    expect(R.gaveUp).toBe(false)
  })

  it('R is always inside the range, and the run is reproducible from the seed', () => {
    for (const seed of [1, 2, 3, 99]) {
      const R = backoffRounds(10, seed)
      for (const r of R.Rounds) expect(r.r >= 0 && r.r <= r.max && Number.isInteger(r.r)).toBe(true)
      expect(backoffRounds(10, seed)).toEqual(R)
    }
  })

  it('collision number K > Kmax (15) gives up', () => {
    const R = backoffRounds(16, 5)
    expect(KMax).toBe(15)
    expect(R.Rounds).toHaveLength(15)
    expect(R.gaveUp).toBe(true)
    expect(backoffRounds(15, 5).gaveUp).toBe(false)
  })
})

describe('backoffScenes', () => {
  it('each collision gives range -> draw, then success at the end', () => {
    const S = backoffScenes(2, 1)
    expect(S.map((s) => `${s.kind}${s.round}`)).toEqual(['range1', 'draw1', 'range2', 'draw2', 'success2'])
  })

  it('giving up ends with a giveup scene', () => {
    const S = backoffScenes(16, 1)
    expect(S.at(-1)?.kind).toBe('giveup')
    expect(S).toHaveLength(15 * 2 + 1)
  })
})
