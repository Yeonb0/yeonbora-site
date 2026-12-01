import { describe, expect, it } from 'vitest'
import { cells, conflicts, load, parityDisk, place, touches } from '../layout'

const grid = (level: 0 | 1 | 4 | 5) => {
  const Rows: string[][] = []
  for (const c of cells(level)) (Rows[c.row] ??= [])[c.disk] = c.label
  return Rows
}

describe('place', () => {
  it('RAID-0 : 14 번은 디스크 2 · 행 3 (14 % 4 = 2, 14 / 4 = 3)', () => {
    expect(place(0, 14)).toEqual({ disk: 2, row: 3 })
  })
  it('RAID-5 : 책 그림 41.7 의 배치와 같다', () => {
    expect(grid(5)).toEqual([
      ['0', '1', '2', '3', 'P0'],
      ['5', '6', '7', 'P1', '4'],
      ['10', '11', 'P2', '8', '9'],
      ['15', 'P3', '12', '13', '14'],
      ['P4', '16', '17', '18', '19'],
    ])
  })
  it('RAID-4 : 패리티는 늘 디스크 4', () => {
    expect(grid(4)[3]).toEqual(['12', '13', '14', '15', 'P3'])
    expect([0, 1, 2, 3, 4].map((r) => parityDisk(4, r))).toEqual([4, 4, 4, 4, 4])
  })
  it('RAID-1 : 책 그림 41.3 (0 0 1 1 / 2 2 3 3 …)', () => {
    expect(grid(1)).toEqual([
      ['0', '0', '1', '1'],
      ['2', '2', '3', '3'],
      ['4', '4', '5', '5'],
      ['6', '6', '7', '7'],
    ])
  })
})

describe('touches · load · conflicts', () => {
  it('RAID-4 에서 4 번과 13 번에 쓰면 두 요청 모두 패리티 디스크 4 를 쓴다', () => {
    const R = [{ b: 4, op: 'write' as const }, { b: 13, op: 'write' as const }]
    expect(conflicts(4, R)).toEqual([4])
    expect(load(4, R)).toEqual([2, 2, 0, 0, 4])
  })
  it('RAID-5 에서 1 번과 10 번에 쓰면 겹치지 않는다 (책 설명)', () => {
    const R = [{ b: 1, op: 'write' as const }, { b: 10, op: 'write' as const }]
    expect(conflicts(5, R)).toEqual([])
    expect(touches(5, 1, 'write').map((t) => t.disk).sort()).toEqual([1, 4])
    expect(touches(5, 10, 'write').map((t) => t.disk).sort()).toEqual([0, 2])
  })
  it('작은 쓰기는 읽기 2 + 쓰기 2', () => {
    const T = touches(5, 1, 'write')
    expect(T.reduce((s, t) => s + t.reads + t.writes, 0)).toBe(4)
  })
  it('미러링 쓰기는 두 사본, 읽기는 하나', () => {
    expect(touches(1, 5, 'write').map((t) => t.disk)).toEqual([2, 3])
    expect(touches(1, 5, 'read')).toHaveLength(1)
  })
  it('RAID-0 은 항상 디스크 하나', () => {
    expect(touches(0, 9, 'write')).toHaveLength(1)
  })
})
