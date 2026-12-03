import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import CountingSort from '../index'

const Values = toValues(Config as VizConfig)

describe('계수 정렬 시각화', () => {
  it('시작 단계 : A · B 칸 8개 · C 칸 6개 · 1 / 19 · 칩 없음', () => {
    const Html = renderToStaticMarkup(<CountingSort values={Values} />)
    expect(Html.match(/class="cs-in"/g)).toHaveLength(8)
    expect(Html.match(/class="cs-out"/g)).toHaveLength(8)
    expect(Html.match(/class="cs-count"/g)).toHaveLength(6)
    expect(Html).toContain('1 / 19')
    expect(Html).not.toContain('cs-chip')
  })
})
