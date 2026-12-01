import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues } from '../../types'
import Config from '../config.json'
import RoundRobin from '../index'

describe('round-robin render', () => {
  it('config 기본값으로 첫 장면이 그려진다', () => {
    const Html = renderToString(createElement(RoundRobin, { values: toValues(Config as never) })).replace(/&gt;/g, '>')
    expect(Html).toContain('<svg')
    expect(Html).toContain('flow 별 queue 에서 순서대로 하나씩')
    expect(Html).not.toContain('NaN')
  })
})
