import { describe, expect, it } from 'vitest'
import { Length, Scenarios, otherWork, upTo, wasted } from '../timeline'

describe('timeline', () => {
  it('모든 줄의 길이가 같다', () => {
    for (const s of Scenarios) {
      expect(s.cpu).toHaveLength(Length)
      expect(s.disk).toHaveLength(Length)
    }
  })
  it('폴링은 CPU 가 5 칸 낭비, 다른 프로세스는 못 돌림', () => {
    const P = Scenarios.find((s) => s.id === 'polling')!
    expect([wasted(P), otherWork(P)]).toEqual([5, 0])
  })
  it('인터럽트는 같은 5 칸에 프로세스 2 가 돈다', () => {
    const I = Scenarios.find((s) => s.id === 'interrupt')!
    expect([wasted(I), otherWork(I)]).toEqual([0, 5])
  })
  it('PIO 는 복사 3 칸을 CPU 가 쓰고, DMA 는 CPU 를 쓰지 않는다', () => {
    const [PIO, DMA] = [Scenarios.find((s) => s.id === 'pio')!, Scenarios.find((s) => s.id === 'dma')!]
    expect(wasted(PIO)).toBe(3)
    expect(wasted(DMA)).toBe(0)
    expect(otherWork(DMA)).toBeGreaterThan(otherWork(PIO))
  })
  it('디스크는 모든 장면에서 프로세스 1 의 I/O 를 5 칸 처리', () => {
    for (const s of Scenarios) expect(s.disk.filter((c) => c === '1')).toHaveLength(5)
  })
  it('upTo 는 t 칸까지만 남긴다', () => {
    expect(upTo(Scenarios[0].cpu, 5).join('')).toBe('11111p.........')
  })
})
