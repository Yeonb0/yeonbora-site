import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Algorithms } from '../data'
import { listItem } from '../Garden'
import type { Preview } from '../solved'

const Bfs = Algorithms.find((a) => a[0] === 'breadth-first-search')!
const Dfs = Algorithms.find((a) => a[0] === 'depth-first-search')!
const Previews: Record<string, Preview> = { 'breadth-first-search': { count: 28, top: [], more: 25 } }

describe('목록 항목', () => {
  it('글이 있는 항목은 상세 화면 링크', () => {
    const Html = renderToStaticMarkup(listItem(Bfs, 'card', Previews, true))
    expect(Html).toMatch(/^<a [^>]*href="\/algo\/algorithm\/[^"]+\/breadth-first-search\/"/)
    expect(Html).toContain('data-algo="breadth-first-search"')
    expect(Html).toContain(`aria-label="${Bfs[1]} (풀이 글 28편)"`)
  })
  it('글이 없는 항목은 누를 수 없다', () => {
    const Html = renderToStaticMarkup(listItem(Dfs, 'chip', Previews, true))
    expect(Html).toMatch(/^<span /)
    expect(Html).toContain('aria-disabled="true"')
    expect(Html).not.toContain('href=')
    expect(Html).not.toContain('data-algo')
  })
})
