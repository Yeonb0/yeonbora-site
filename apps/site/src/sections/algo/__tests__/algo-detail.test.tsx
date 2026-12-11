import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AlgoDetail } from '../detail/AlgoDetail'
import { vizIdFor, type Solved } from '../solved'

const Bronze1: Solved = { id: 'boj-10828', num: 10828, name: '스택', tier: 'Bronze', date: '2026.01.18' }
const Silver1: Solved = { id: 'boj-1874', num: 1874, name: '스택 수열', tier: 'Silver', date: '2026.01.18' }
const Silver2: Solved = { id: 'boj-9012', num: 9012, name: '괄호', tier: 'Silver', date: '2026.01.19' }

describe('AlgoDetail', () => {
  it('필터 칩은 전체 + 있는 티어만', () => {
    const Html = renderToStaticMarkup(<AlgoDetail rows={[Bronze1, Silver1, Silver2]} />)
    expect(Html).toContain('전체')
    expect(Html).toContain('Silver')
    expect(Html).not.toContain('Gold')
    expect(Html).toContain('시각화 준비 중')
  })
  it('문제 수 · 행 링크 · 분할선', () => {
    const Html = renderToStaticMarkup(<AlgoDetail rows={[Bronze1, Silver1, Silver2]} />)
    expect(Html).toContain('3문제')
    expect(Html).toContain('href="/posts/boj-1874/"')
    expect(Html).toContain('2026.01.19')
    expect(Html).toContain('role="separator"')
    expect(Html).toContain('aria-pressed="true"')
  })
  it('vizId 를 주면 시각화 칸을 그리고 준비 중 칸은 없다', () => {
    const Html = renderToStaticMarkup(<AlgoDetail rows={[Bronze1]} vizId="algo-breadth-first-search" />)
    expect(Html).toContain('data-viz="algo-breadth-first-search"')
    expect(Html).not.toContain('시각화 준비 중')
  })
})

describe('vizIdFor', () => {
  it('algo-<slug> 가 있으면 그 id', () => {
    expect(vizIdFor('breadth-first-search', ['algo-breadth-first-search', 'bit-stuffing'])).toBe('algo-breadth-first-search')
  })
  it('없으면 undefined', () => {
    expect(vizIdFor('stack', ['bit-stuffing'])).toBeUndefined()
  })
})
