import { describe, expect, it } from 'vitest'
import { eul, eun, ga, ro, wa } from '../josa'

describe('josa', () => {
  it('을 / 를', () => {
    expect([0, 1, 2, 3, 6, 7, 8, 9, 23, 40, 72].map(eul).join('')).toBe('을을를을을을을를을을를')
  })
  it('으로 / 로 (ㄹ 받침은 로)', () => {
    expect([0, 1, 2, 3, 6, 7, 8].map(ro).join(' ')).toBe('으로 로 로 으로 으로 로 로')
  })
  it('은 / 는', () => {
    expect([23, 45, 72, 81, 40].map(eun).join('')).toBe('은는는은은')
  })
  it('이 / 가', () => {
    expect([5, 6, 4, 3].map(ga).join('')).toBe('가이가이')
  })
  it('과 / 와', () => {
    expect([5, 2, 7, 6].map(wa).join('')).toBe('와와과과')
  })
})
