import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import Bfs from '../index'

const Values = toValues(Config as VizConfig)

describe('BFS 시각화', () => {
  it('시작 단계 : 설명은 aria-live, 큐에 0, 라벨 문구', () => {
    const Html = renderToStaticMarkup(<Bfs values={{ ...Values, labels: { queue: 'Q', empty: '없음' } }} />)
    // 자동 재생 중에는 단계마다 읽지 않는다
    expect(Html).toContain('aria-live="off"')
    expect(Html).not.toContain('aria-live="polite"')
    expect(Html).toContain('시작 정점 0을 큐에 넣습니다. 거리는 0입니다.')
    expect(Html).toContain('>Q<')
    expect(Html).not.toContain('없음')
    expect(Html).toContain('viewBox="0 0 680 400"')
    expect(Html).toContain('1 / 11')
  })
  it('정점 9개 · 간선 12개', () => {
    const Html = renderToStaticMarkup(<Bfs values={Values} />)
    expect(Html.match(/class="bfs-node"/g)).toHaveLength(9)
    expect(Html.match(/class="bfs-edge"/g)).toHaveLength(12)
  })
  it('config 색이 정점에 쓰인다', () => {
    const Html = renderToStaticMarkup(<Bfs values={{ ...Values, current: '#123456' }} />)
    expect(Html).toContain('rgba(18, 52, 86, 0.2)')
  })
})
