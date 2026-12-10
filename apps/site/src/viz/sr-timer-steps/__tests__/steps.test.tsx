import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import SrTimerSteps from '../index'
import { Chips, RecvCells, SendCells, Steps, TimerAt, WinFrom } from '../steps'

describe('sr-timer-steps 자료', () => {
  it('원본 열 줄 = 열 장면, 장면마다 칸 · timer · window 가 있다', () => {
    expect(Steps).toHaveLength(10)
    for (const A of [SendCells, RecvCells, WinFrom, TimerAt]) expect(A).toHaveLength(10)
  })
  it('칩 자리는 0 ~ 1, 끊긴 칩은 끊긴 자리에서 멈춘다', () => {
    for (const c of Chips) {
      for (const p of c.pos) if (p !== undefined) expect(p >= 0 && p <= 1).toBe(true)
      if (c.lostAt !== undefined) expect(c.pos.filter((p) => p !== undefined).at(-1)).toBe(c.lostAt)
    }
  })
})

describe('sr-timer-steps 화면', () => {
  it('원본 문장 목록과 지금 줄 표시, 1 / 10', () => {
    const Html = renderToStaticMarkup(<SrTimerSteps values={toValues(Config as VizConfig)} />)
    expect(Html).toContain('Sender가 Frame 0, 1, 2, 3을 전송 (Timer를 Frame 0에 대해 시작)')
    expect(Html).toContain('aria-current="step"')
    expect(Html).toContain('1 / 10')
  })
})
