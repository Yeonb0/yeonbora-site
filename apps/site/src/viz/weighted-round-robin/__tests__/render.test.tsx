import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues } from '../../types'
import Config from '../config.json'
import WeightedRoundRobin from '../index'

describe('weighted-round-robin render', () => {
  it('config 기본값으로 첫 장면이 그려진다', () => {
    const Html = renderToString(createElement(WeightedRoundRobin, { values: toValues(Config as never) })).replace(/&gt;/g, '>')
    expect(Html).toContain('<svg')
    expect(Html).toContain('한 바퀴에 A 3개 · B 1개 · C 1개')
    expect(Html).not.toContain('NaN')
  })
})
