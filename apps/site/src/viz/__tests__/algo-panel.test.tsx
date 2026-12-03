import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AlgoPanel } from '../AlgoPanel'
import { cellLook } from '../algoTheme'

describe('AlgoPanel', () => {
  it('틀 : viewBox · 재생 중 aria-live off · 보조 줄 · 단계 표시', () => {
    const Html = renderToStaticMarkup(
      <AlgoPanel label="x" w={680} h={300} css="" caption="설명" steps={{ k: 0, last: 4, playing: true, dispatch: () => {} }} accent="#5e7ce2" row={<span>줄</span>}>
        <g />
      </AlgoPanel>,
    )
    expect(Html).toContain('viewBox="0 0 680 300"')
    expect(Html).toContain('aria-live="off"')
    expect(Html).toContain('>줄<')
    expect(Html).toContain('1 / 5')
    expect(Html).toMatch(/min-height:160px/)
  })
  it('cellLook : 범위 칸은 current 의 0.2 바탕', () => {
    expect(cellLook('range', '#123456', '#5e7ce2')).toMatchObject({ fill: 'rgba(18, 52, 86, 0.2)', stroke: '#123456', scale: 1 })
    expect(cellLook('out', '#d45e20', '#5e7ce2').opacity).toBe(0.35)
  })
})
