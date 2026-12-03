import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import MergeSort from '../index'

const Values = toValues(Config as VizConfig)

describe('병합 정렬 시각화', () => {
  it('시작 단계 : 칸 8개 · 단계 1 / 12', () => {
    const Html = renderToStaticMarkup(<MergeSort values={Values} />)
    expect(Html.match(/class="ms-cell"/g)).toHaveLength(8)
    expect(Html).toContain('1 / 12')
  })
})
