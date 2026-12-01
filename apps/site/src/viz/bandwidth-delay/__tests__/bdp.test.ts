import { describe, expect, it } from 'vitest'
import { bdpBits, filledCells, pipeGrid } from '../bdp'

describe('bdpBits : bandwidth (bps) × delay (s) = bits', () => {
  it('5 bps × 4 s = 20 bit', () => {
    expect(bdpBits(5, 4)).toBe(20)
  })
  it('1 Mbps × 10 ms = 10,000 bit', () => {
    expect(bdpBits(1e6, 0.01)).toBeCloseTo(10000)
  })
})

describe('pipeGrid : 굵기 = bandwidth, 길이 = delay, 칸 하나 = 1,000 bit', () => {
  it('4 Mbps × 8 ms = 32 칸 = 32,000 bit', () => {
    expect(pipeGrid(4, 8)).toEqual({ rows: 4, cols: 8, cells: 32, bits: 32000 })
  })
  it('delay 를 2배로 늘리면 담긴 bit 도 2배', () => {
    expect(pipeGrid(4, 16).bits).toBe(2 * pipeGrid(4, 8).bits)
  })
  it('bandwidth 를 2배로 늘려도 담긴 bit 가 2배', () => {
    expect(pipeGrid(8, 8).bits).toBe(2 * pipeGrid(4, 8).bits)
  })
})

describe('filledCells', () => {
  it('진행도에 맞춰 칸이 차고, 범위를 벗어나지 않는다', () => {
    expect(filledCells(32, 0)).toBe(0)
    expect(filledCells(32, 0.5)).toBe(16)
    expect(filledCells(32, 1)).toBe(32)
    expect(filledCells(32, 2)).toBe(32)
    expect(filledCells(32, -1)).toBe(0)
  })
})
