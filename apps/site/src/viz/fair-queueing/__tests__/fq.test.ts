import { describe, expect, it } from 'vitest'
import { fairQueue, fqCaption, parseQueues } from '../fq'

// 노트 그림 : A [4, 4], B [2, 2, 2, 2], C [8], tie break A > B > C
const Queues = [[4, 4], [2, 2, 2, 2], [8]]

describe('fairQueue', () => {
  const Steps = fairQueue(Queues)
  it('matches the note table : S before each step, served queue, packet', () => {
    expect(Steps.map((s) => s.S)).toEqual([[0, 0, 0], [4, 0, 0], [4, 2, 0], [4, 2, 8], [4, 4, 8], [8, 4, 8], [8, 6, 8]])
    expect(Steps.map((s) => 'ABC'[s.serve])).toEqual(['A', 'B', 'C', 'B', 'A', 'B', 'B'])
    expect(Steps.map((s) => s.size)).toEqual([4, 2, 8, 2, 4, 2, 2])
    expect(Steps.at(-1)?.after).toEqual([8, 8, 8])
  })
  it('ties are broken A > B > C and reported', () => {
    expect(Steps[0].tied).toEqual([0, 1, 2])
    expect(Steps[1].tied).toEqual([1, 2])
    expect(Steps[4].tied).toEqual([0, 1])
    expect(Steps[2].tied).toEqual([2])
  })
  it('stops when every queue is empty', () => {
    expect(fairQueue([[], [], []])).toEqual([])
  })
})

describe('use it or lose it', () => {
  // 노트 : S1 150만 / S2 151만 / S3 2천 → S3 가 혼자 독점
  const Q = [[1, 1, 1], [1, 1, 1], [1, 1, 1]]
  const Init = [1500000, 1510000, 2000]
  it('without it, the low queue sends alone', () => {
    const S = fairQueue(Q, { init: Init })
    expect(S.slice(0, 3).map((s) => s.serve)).toEqual([2, 2, 2])
  })
  it('with it, the lowest queue is lifted to the min of the others first', () => {
    const S = fairQueue(Q, { init: Init, lift: true })
    expect(S[0].serve).toBe(2)
    expect(S[0].lifted).toBe(1500000)
    expect(S[0].after[2]).toBe(1500001)
    expect(S[1].serve).toBe(0)
    expect(S.slice(0, 3).map((s) => s.serve)).not.toEqual([2, 2, 2])
  })
})

describe('parseQueues', () => {
  it('reads sizes per queue and clamps', () => {
    expect(parseQueues({ A: '4 4', B: '2 2 2 2', C: '8' })).toEqual(Queues)
    expect(parseQueues({ A: '', B: 'x 3', C: '0 99' })).toEqual([[], [3], [1, 9]])
    expect(parseQueues({ A: '1 1 1 1 1 1 1 1 1 1', B: '', C: '' })[0]).toHaveLength(6)
  })
})

describe('fqCaption', () => {
  it('names the min S, or the tie break', () => {
    const S = fairQueue(Queues)
    expect(fqCaption(S[2], 'pick')).toBe('step 3 : S 가 가장 작은 C 선택')
    expect(fqCaption(S[0], 'pick')).toBe('step 1 : S 가 모두 같음 → A > B > C 로 A 선택')
    expect(fqCaption(S[4], 'pick')).toBe('step 5 : S_A = S_B 가 같음 → A > B > C 로 A 선택')
    expect(fqCaption(S[1], 'send')).toBe('step 2 : B:2 전송 → S_B = 0 + 2 = 2')
  })
})
