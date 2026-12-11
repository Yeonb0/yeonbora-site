import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import { frames, parseGrid } from '../bfs'
import Config from '../config.json'
import Bfs, { Field } from '../index'
import { layout } from '../layout'

const Values = toValues(Config as VizConfig)
const G = parseGrid(Field)

describe('BFS 시각화', () => {
  it('start frame markup', () => {
    const Html = renderToStaticMarkup(<Bfs values={Values} />)
    expect(Html.match(/class="bfs-tile/g)).toHaveLength(18)
    expect(Html.match(/class="bfs-wall"/g)).toHaveLength(6)
    expect(Html).toContain('1 / 18 단계')
    for (const P of ['>cur<', '>q<', '>출발<', '>도착<', '>(0,0)<']) expect(Html).toContain(P)
    expect(Html).toContain('viewBox="0 0 640')
    expect(Html.match(/class="dot"/g)).toHaveLength(18)
    // 자동 재생 중에는 단계마다 읽지 않는다
    expect(Html).toContain('aria-live="off"')
    expect(Html).toContain('출발 칸 (0, 0) 큐에 넣음')
  })
  it('queue row fits 320', () => {
    const MaxQ = Math.max(...frames(G).map((f) => f.queue.length))
    for (const W of [320, 640, 830]) {
      const L = layout(W, G)
      expect(L.qx(MaxQ - 1) + L.chipW / 2, `${W}`).toBeLessThanOrEqual(W)
      expect(L.curX - L.chipW / 2 - 30, `${W}`).toBeGreaterThanOrEqual(0)
      // 격자 왼쪽 끝 (행 끝, 열 0) · 오른쪽 끝 (행 0, 열 끝)
      expect(L.P(0, G.rows, 0)[0], `${W}`).toBeGreaterThanOrEqual(0)
      expect(L.P(G.cols, 0, 0)[0], `${W}`).toBeLessThanOrEqual(W)
    }
  })
})
