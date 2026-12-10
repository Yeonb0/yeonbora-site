import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import BinarySearch from '../index'

const Values = toValues(Config as VizConfig)

describe('이분 탐색 시각화', () => {
  it('시작 단계 : 칸 12개 · 1 / 8 단계 · 칩 · 타임라인 8개', () => {
    const Html = renderToStaticMarkup(<BinarySearch values={Values} />)
    expect(Html.match(/class="bs-cell"/g)).toHaveLength(12)
    expect(Html).toContain('1 / 8 단계')
    for (const P of ['>lo<', '>hi<', '>mid<']) expect(Html).toContain(P)
    expect(Html.match(/class="dot"/g)).toHaveLength(8)
    expect(Html).toContain('viewBox="0 0 640')
  })
  it('target 40 이면 단계 10개', () => {
    expect(renderToStaticMarkup(<BinarySearch values={{ ...Values, target: '40' }} />)).toContain('1 / 10 단계')
  })
})
