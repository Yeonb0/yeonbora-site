import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import BubbleSort from '../index'

describe('버블 정렬 시각화', () => {
  it('시작 단계 : 막대 6개 · 단계 1 / 16', () => {
    const Html = renderToStaticMarkup(<BubbleSort values={toValues(Config as VizConfig)} />)
    expect(Html.match(/class="bb-bar"/g)).toHaveLength(6)
    expect(Html).toContain('1 / 16')
  })
})
