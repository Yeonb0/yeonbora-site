import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import { Msgs, progress, Scenes, travel, WinSize } from '../gbn'
import GbnTimeout from '../index'

describe('gbn-timeout 자료', () => {
  it('원본 12줄 = 12장면, 송신 창 크기 7', () => {
    expect(Scenes).toHaveLength(12)
    expect(WinSize).toBe(7)
  })
  it('보낸 칸은 모두 창 안에 있다', () => {
    for (const S of Scenes) for (const i of S.out) expect(i >= S.sf && i < S.sf + WinSize).toBe(true)
  })
  it('손실된 Frame 1 은 가운데에서 멈춘다', () => {
    const Lost = Msgs.find((m) => m.lost)!
    expect(progress(Lost, 3)).toBe(0.5)
    expect(progress(Lost, 4)).toBeNull()
  })
  it('ACK 2 는 장면 7 ~ 9 에 걸쳐 온다', () => {
    const Ack2 = Msgs.find((m) => m.label === 'ACK 2')!
    expect(travel(Ack2, 7, 0)).toBe(0)
    expect(travel(Ack2, 8, 1)).toBeCloseTo(2 / 3)
    expect(travel(Ack2, 9, 1)).toBe(1)
  })
})

describe('gbn-timeout 화면', () => {
  it('처음 장면 : 송신 칸 11 + 수신 칸 8, 1 / 12', () => {
    const Html = renderToStaticMarkup(<GbnTimeout values={toValues(Config as VizConfig)} />)
    expect(Html.match(/<rect/g)!.length).toBeGreaterThanOrEqual(19)
    expect(Html).toContain('Start timer')
    expect(Html).toContain('1 / 12')
  })
})
