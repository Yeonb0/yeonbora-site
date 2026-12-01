import { describe, expect, it } from 'vitest'
import { persistencePlan, type Params } from '../persistence'

const P: Params = { busy: 6, p: 0.3, seed: 4, retryMax: 3 }

describe('1-persistent', () => {
  it('keeps sensing during busy and sends the moment it turns idle', () => {
    const R = persistencePlan('one', P)
    expect(R.listen).toEqual([0, 6])
    expect(R.sendAt).toBe(6)
    expect(R.waits).toEqual([])
  })
})

describe('non-persistent', () => {
  it('senses once, waits a random time when busy, and sends at the first sense that finds idle', () => {
    const R = persistencePlan('non', P)
    expect(R.senses[0]).toBe(0)
    expect(R.listen).toBeNull()
    // 마지막 sensing 만 idle, 앞의 sensing 은 모두 busy
    expect(R.senses.slice(0, -1).every((t) => t < P.busy)).toBe(true)
    expect(R.senses.at(-1)).toBe(R.sendAt)
    expect(R.sendAt).toBeGreaterThanOrEqual(P.busy)
    // 대기는 1 ~ retryMax 칸이고 sensing 과 sensing 사이를 정확히 채운다
    for (const [a, b] of R.waits) expect(b - a >= 1 && b - a <= P.retryMax).toBe(true)
    expect(R.waits.map((w) => w[0])).toEqual(R.senses.slice(0, -1))
  })

  it('wastes idle time : it never sends before busy ends, often after', () => {
    for (let seed = 1; seed <= 30; seed++) expect(persistencePlan('non', { ...P, seed }).sendAt).toBeGreaterThanOrEqual(P.busy)
    const Late = Array.from({ length: 30 }, (_, i) => persistencePlan('non', { ...P, seed: i + 1 }).sendAt > P.busy)
    expect(Late.some(Boolean)).toBe(true)
  })
})

describe('p-persistent', () => {
  it('p = 1 sends right when idle', () => {
    const R = persistencePlan('p', { ...P, p: 1 })
    expect(R.sendAt).toBe(6)
    expect(R.draws).toEqual([{ t: 6, send: true }])
  })

  it('each idle slot draws once : sends with the first success, waits one slot after each failure', () => {
    const R = persistencePlan('p', { ...P, p: 0.2, seed: 11 })
    expect(R.listen).toEqual([0, R.sendAt])
    expect(R.draws.at(-1)).toEqual({ t: R.sendAt, send: true })
    expect(R.draws.slice(0, -1).every((d) => !d.send)).toBe(true)
    expect(R.draws.map((d) => d.t)).toEqual(Array.from({ length: R.draws.length }, (_, i) => 6 + i))
    expect(R.waits).toEqual(R.draws.slice(0, -1).map((d) => [d.t, d.t + 1]))
  })
})

describe('reproducible', () => {
  it('same seed gives the same plan', () => {
    for (const m of ['one', 'non', 'p'] as const) expect(persistencePlan(m, P)).toEqual(persistencePlan(m, P))
  })
})
