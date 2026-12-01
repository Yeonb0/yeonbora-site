import { describe, expect, it } from 'vitest'
import { tween, tweenMs } from '../motion'

describe('motion', () => {
  it('tweenMs : 한 단계 시간의 절반쯤, 180 ~ 480ms 사이', () => {
    expect(tweenMs(900, 1)).toBe(450)
    expect(tweenMs(900, 3)).toBe(180)
    expect(tweenMs(2000, 1)).toBe(480)
  })
  it('tween : 속성마다 같은 시간, reduced 면 없음', () => {
    expect(tween(false, 300)).toBe('transform 300ms ease-in-out, fill 300ms ease-in-out, stroke 300ms ease-in-out, opacity 300ms ease-in-out')
    expect(tween(false, 200, ['transform'])).toBe('transform 200ms ease-in-out')
    expect(tween(true, 300)).toBe('none')
  })
})
