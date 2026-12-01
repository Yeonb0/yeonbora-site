// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { toValues, type VizComponent, type VizConfig } from '../../types'
import FourBFiveB from '../../4b5b'
import Config4 from '../../4b5b/config.json'
import TwoB1Q from '../../2b1q'
import Config2 from '../../2b1q/config.json'
import Ami from '../../ami'
import ConfigAmi from '../../ami/config.json'
import B8zs from '../../b8zs'
import ConfigB8 from '../../b8zs/config.json'
import Hdb3 from '../../hdb3'
import ConfigHd from '../../hdb3/config.json'
import Mlt3 from '../../mlt-3'
import ConfigMl from '../../mlt-3/config.json'
import { readBits, readLabels, spanPath, waveLayout } from '../WaveRows'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

describe('WaveRows helpers', () => {
  it('readBits : 공백은 없애고 0 · 1 이 아니면 빈 글자, 최대 길이로 자른다', () => {
    expect(readBits('0100 1110', 16)).toBe('01001110')
    expect(readBits('01a', 16)).toBe('')
    expect(readBits('0101010101', 4)).toBe('0101')
  })
  it('readLabels : 없는 키는 기본값', () => {
    expect(readLabels({ a: 'x' }, { a: 'A', b: 'B' })).toEqual({ a: 'x', b: 'B' })
  })
  it('spanPath : 계단 path, 시작 칸이 0 이 아니면 앞 칸에서 올라온다', () => {
    expect(spanPath([1, 1, -1], 0, 3, 10, 50, 20, 10)).toBe('M10 40H30H50V60H70')
    expect(spanPath([1, 1, -1], 2, 3, 10, 50, 20, 10)).toBe('M50 40V60H70')
  })
  it('waveLayout : 16 칸이어도 viewBox 너비는 440 이하', () => {
    expect(waveLayout(16, [60]).W).toBeLessThanOrEqual(440)
  })
})

const Cases: [string, VizComponent, VizConfig][] = [
  ['ami', Ami, ConfigAmi as VizConfig],
  ['mlt-3', Mlt3, ConfigMl as VizConfig],
  ['b8zs', B8zs, ConfigB8 as VizConfig],
  ['hdb3', Hdb3, ConfigHd as VizConfig],
  ['2b1q', TwoB1Q, Config2 as VizConfig],
  ['4b5b', FourBFiveB, Config4 as VizConfig],
]

describe('render', () => {
  it.each(Cases)('%s : 기본값으로 그려지고, 잘못된 입력은 빈 상자', (_id, Viz, Config) => {
    const Div = document.createElement('div')
    const Root = createRoot(Div)
    act(() => Root.render(<Viz values={toValues(Config)} />))
    expect(Div.querySelector('svg')).not.toBeNull()
    expect(Div.querySelectorAll('svg path').length).toBeGreaterThan(0)
    act(() => Root.render(<Viz values={{ ...toValues(Config), input: 'xyz' }} />))
    expect(Div.querySelector('svg')).toBeNull()
  })
  it('b8zs · hdb3 : 치환 칸의 V · B 글자가 나온다', () => {
    for (const [Viz, Config] of [[B8zs, ConfigB8], [Hdb3, ConfigHd]] as const) {
      const Div = document.createElement('div')
      act(() => createRoot(Div).render(<Viz values={toValues(Config as VizConfig)} />))
      const Texts = [...Div.querySelectorAll('svg text')].map((t) => t.textContent)
      expect(Texts).toContain('V')
      expect(Texts).toContain('B')
    }
  })
})
