import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import ParametricSearch from '../index'

const Values = toValues(Config as VizConfig)

describe('매개 변수 탐색 시각화', () => {
  it('시작 단계 : 칸 9개 · 통나무 3개 · 단계 1 / 6 · 라벨', () => {
    const Html = renderToStaticMarkup(<ParametricSearch values={{ ...Values, labels: { logs: '통나무X', line: '후보X' } }} />)
    expect(Html.match(/class="ps-cell"/g)).toHaveLength(9)
    expect(Html.match(/class="ps-log"/g)).toHaveLength(3)
    expect(Html).toContain('1 / 6')
    expect(Html).toContain('>통나무X<')
    expect(Html).toContain('>후보X<')
  })
})
