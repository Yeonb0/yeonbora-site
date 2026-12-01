import { describe, expect, it } from 'vitest'
import { niceStep, phaseRuns, simulate } from '../cwnd'

const Base = { ssthresh: 8, rtts: 14, dupAckAt: 5, timeoutAt: 9 }

describe('simulate', () => {
  it('default run : slow start doubling, +1 MSS, fast recovery, timeout back to 1 MSS', () => {
    const P = simulate(Base)
    expect(P.map((p) => p.cwnd)).toEqual([1, 2, 4, 8, 9, 10, 5, 6, 7, 8, 1, 2, 4, 5, 6])
    expect(P.map((p) => p.phase)).toEqual(['ss', 'ss', 'ss', 'ss', 'ca', 'ca', 'fr', 'ca', 'ca', 'ca', 'to', 'ss', 'ss', 'ca', 'ca'])
  })

  it('slow start doubles each RTT and stops at SSThresh (no overshoot)', () => {
    const P = simulate({ ssthresh: 6, rtts: 5, dupAckAt: -1, timeoutAt: -1 })
    expect(P.map((p) => p.cwnd)).toEqual([1, 2, 4, 6, 7, 8])
    expect(P.map((p) => p.phase)).toEqual(['ss', 'ss', 'ss', 'ss', 'ca', 'ca'])
  })

  it('3 dup ACK : SSThresh = CWND / 2 first, then CWND = SSThresh, slow start skipped', () => {
    const P = simulate(Base)
    // RTT 5 에서 CWND 10 → SSThresh 5, CWND 5, 바로 congestion avoidance
    expect(P[5]).toMatchObject({ cwnd: 10, ssthresh: 8 })
    expect(P[6]).toMatchObject({ cwnd: 5, ssthresh: 5, phase: 'fr', cause: 'dup', from: 10 })
    expect(P[7]).toMatchObject({ cwnd: 6, phase: 'ca' })
  })

  it('timeout : SSThresh = CWND / 2 of the drop moment, CWND = 1, slow start again up to the new SSThresh', () => {
    const P = simulate(Base)
    expect(P[9]).toMatchObject({ cwnd: 8 })
    expect(P[10]).toMatchObject({ cwnd: 1, ssthresh: 4, phase: 'to', cause: 'timeout', from: 8 })
    expect(P.slice(10).map((p) => p.cwnd)).toEqual([1, 2, 4, 5, 6])
    expect(P[12]).toMatchObject({ cwnd: 4, phase: 'ss' })
    expect(P[13]).toMatchObject({ cwnd: 5, phase: 'ca' })
  })

  it('SSThresh in effect : 8 until the dup ACK, 5 until the timeout, then 4', () => {
    expect(simulate(Base).map((p) => p.ssthresh)).toEqual([8, 8, 8, 8, 8, 8, 5, 5, 5, 5, 4, 4, 4, 4, 4])
  })

  it('events outside the run are ignored, timeout wins on the same RTT', () => {
    expect(simulate({ ssthresh: 4, rtts: 4, dupAckAt: 9, timeoutAt: -1 }).map((p) => p.phase)).toEqual(['ss', 'ss', 'ss', 'ca', 'ca'])
    const P = simulate({ ssthresh: 8, rtts: 6, dupAckAt: 4, timeoutAt: 4 })
    expect(P[5]).toMatchObject({ phase: 'to', cwnd: 1 })
  })

  it('SSThresh never goes below 1 MSS', () => {
    const P = simulate({ ssthresh: 1, rtts: 3, dupAckAt: 0, timeoutAt: -1 })
    expect(P[1]).toMatchObject({ phase: 'fr', cwnd: 1, ssthresh: 1 })
  })
})

describe('phaseRuns', () => {
  it('groups consecutive segments of one phase', () => {
    const R = phaseRuns(simulate(Base))
    expect(R.map((r) => `${r.phase}:${r.from}-${r.to}`)).toEqual(['ss:0-3', 'ca:3-5', 'fr:5-6', 'ca:6-9', 'to:9-10', 'ss:10-12', 'ca:12-14'])
  })
})

describe('niceStep', () => {
  it('picks a readable y tick step', () => {
    expect([8, 10, 16, 20, 40].map(niceStep)).toEqual([2, 2, 4, 5, 10])
  })
})
