import { describe, expect, it } from 'vitest'
import { maxWindow, srCase, windowSet } from '../sr'

describe('srCase', () => {
  it('note example : m = 4 → window 8 is the largest that works', () => {
    expect(maxWindow(4)).toBe(8)
    const C = srCase(4, 8)
    expect(C.Mod).toBe(16)
    expect(C.Scenes.map((s) => s.kind)).toEqual(['start', 'moved', 'resend', 'result'])
    expect(C.Scenes[0].recvWin).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect(C.Scenes[1].recvWin).toEqual([8, 9, 10, 11, 12, 13, 14, 15])
    expect(C.Overlap).toEqual([])
    expect(C.Scenes[3].accepted).toBe(false)
  })

  it('window 9 with m = 4 : the new receive window wraps and contains the old frame 0', () => {
    const C = srCase(4, 9)
    expect(C.Scenes[1].recvWin).toEqual([9, 10, 11, 12, 13, 14, 15, 0, 1])
    expect(C.Overlap).toEqual([0, 1])
    expect(C.Scenes[2].chip).toBe(0)
    expect(C.Scenes[3].accepted).toBe(true)
  })

  it('overlap exists exactly when window > 2^(m-1)', () => {
    for (const m of [2, 3, 4]) {
      for (let w = 1; w < 2 ** m; w++) {
        expect(srCase(m, w).Overlap.length > 0).toBe(w > maxWindow(m))
      }
    }
  })

  it('windowSet wraps around the number space', () => {
    expect(windowSet(14, 4, 16)).toEqual([14, 15, 0, 1])
  })

  it('rejects a window bigger than the number space', () => {
    expect(() => srCase(2, 5)).toThrow()
  })
})
