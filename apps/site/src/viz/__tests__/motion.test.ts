import { describe, expect, it } from 'vitest'
import { EaseInOut, EaseOut, easeInOut, tween, tweenMs } from '../motion'

describe('motion', () => {
  it('tweenMs : 한 단계 시간의 절반쯤, 180 ~ 480ms 사이', () => {
    expect(tweenMs(900, 1)).toBe(450)
    expect(tweenMs(900, 3)).toBe(180)
    expect(tweenMs(2000, 1)).toBe(480)
  })
  it('tween : 속성마다 같은 시간, opacity 만 ease-out, reduced 면 없음', () => {
    expect(tween(false, 300)).toBe(`transform 300ms ${EaseInOut}, fill 300ms ${EaseInOut}, stroke 300ms ${EaseInOut}, opacity 300ms ${EaseOut}`)
    expect(tween(false, 200, ['transform'])).toBe(`transform 200ms ${EaseInOut}`)
    expect(tween(true, 300)).toBe('none')
  })
  it('easeInOut : 0 · 0.5 · 1 을 지나고 범위 밖은 자른다', () => {
    expect(easeInOut(0)).toBe(0)
    expect(easeInOut(0.5)).toBe(0.5)
    expect(easeInOut(1)).toBe(1)
    expect(easeInOut(-1)).toBe(0)
    expect(easeInOut(2)).toBe(1)
  })
})
