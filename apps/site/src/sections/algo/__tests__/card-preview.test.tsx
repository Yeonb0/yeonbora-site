import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CardPreview } from '../CardPreview'
import type { Solved } from '../solved'

const S1: Solved = { id: 'boj-1260', num: 1260, name: 'DFS와 BFS', tier: 'Silver', date: '2026.01.18' }
const S2: Solved = { id: 'boj-2178', num: 2178, name: '미로 탐색', tier: 'Silver', date: '2026.01.18' }
const S3: Solved = { id: 'boj-9019', num: 9019, name: 'DSLR', tier: 'Gold', date: '2026.01.20' }

describe('CardPreview', () => {
  it('문제 3개와 나머지 수를 보인다', () => {
    const Html = renderToStaticMarkup(<CardPreview at={{ slug: 'bfs', rect: { left: 10, bottom: 20 } }} previews={{ bfs: { count: 28, top: [S1, S2, S3], more: 25 } }} />)
    expect(Html).toContain('1260')
    expect(Html).toContain('외 25문제')
  })
  it('at 이 없으면 아무것도 그리지 않는다', () => {
    expect(renderToStaticMarkup(<CardPreview at={null} previews={{}} />)).toBe('')
  })
  it('나머지가 없으면 나머지 줄을 빼고, 미리보기가 없는 slug 는 그리지 않는다', () => {
    const Html = renderToStaticMarkup(<CardPreview at={{ slug: 'bfs', rect: { left: 0, bottom: 0 } }} previews={{ bfs: { count: 1, top: [S1], more: 0 } }} />)
    expect(Html).not.toContain('외 ')
    expect(renderToStaticMarkup(<CardPreview at={{ slug: 'dfs', rect: { left: 0, bottom: 0 } }} previews={{}} />)).toBe('')
  })
})
