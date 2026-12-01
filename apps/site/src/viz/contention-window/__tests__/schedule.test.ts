import { describe, expect, it } from 'vitest'
import { schedule, type Params } from '../schedule'

// 노트 예시 : time slot 20us · IFS 50us · frame 100us · Window A 5 / B 10 / C 15
const Note: Params = { windows: [5, 10, 15], slotUs: 20, ifsUs: 50, frameUs: 100 }

describe('note example', () => {
  const R = schedule(Note)

  it('A sends first, then B, then C', () => {
    expect(R.map((r) => r.winners)).toEqual([[0], [1], [2]])
  })

  it('every round waits IFS, counts down in idle, then the winner sends', () => {
    expect(R.map((r) => [r.ifs, r.count, r.send])).toEqual([
      [[0, 50], [50, 150], [150, 250]],
      [[250, 300], [300, 400], [400, 500]],
      [[500, 550], [550, 650], [650, 750]],
    ])
  })

  it('busy pauses the others : the counter is kept, not reset', () => {
    expect(R[0].before).toEqual([5, 10, 15])
    expect(R[0].after).toEqual([0, 5, 10])
    expect(R[1].before).toEqual([null, 5, 10])
    expect(R[1].after).toEqual([null, 0, 5])
    expect(R[2].before).toEqual([null, null, 5])
    expect(R[2].after).toEqual([null, null, 0])
  })
})

describe('ties', () => {
  it('two stations reaching 0 together collide, and the rest keep their counters', () => {
    const R = schedule({ ...Note, windows: [5, 5, 15] })
    expect(R[0].winners).toEqual([0, 1])
    expect(R[0].collision).toBe(true)
    expect(R[0].after).toEqual([0, 0, 10])
    expect(R[1].winners).toEqual([2])
    expect(R[1].before).toEqual([null, null, 10])
  })
})

describe('other parameters', () => {
  it('times follow slot, IFS and frame length', () => {
    const R = schedule({ windows: [2, 4], slotUs: 10, ifsUs: 20, frameUs: 30 })
    expect(R[0].count).toEqual([20, 40])
    expect(R[0].send).toEqual([40, 70])
    expect(R[1].ifs).toEqual([70, 90])
    expect(R[1].count).toEqual([90, 110])
    expect(R[1].send).toEqual([110, 140])
  })
})
