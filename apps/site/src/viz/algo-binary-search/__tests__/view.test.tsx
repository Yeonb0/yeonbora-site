import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import BinarySearch from '../index'

const Values = toValues(Config as VizConfig)

describe('이분 탐색 시각화', () => {
  it('시작 단계 : 칸 12개 · 단계 1 / 5 · 라벨', () => {
    const Html = renderToStaticMarkup(<BinarySearch values={{ ...Values, labels: { lo: 'L', hi: 'H', mid: 'M' } }} />)
    expect(Html.match(/class="bs-cell"/g)).toHaveLength(12)
    expect(Html).toContain('1 / 5')
    expect(Html).toContain('>L<')
  })
  it('target 40 이면 단계 1 / 6', () => {
    expect(renderToStaticMarkup(<BinarySearch values={{ ...Values, target: '40' }} />)).toContain('1 / 6')
  })
})
