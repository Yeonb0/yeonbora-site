import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import type { DraftsManifest } from '../manifest'

// virtual:drafts-viz 는 묶음 빌드에서만 있다
vi.mock('../VizView', () => ({ VizView: ({ id }: { id: string }) => <div data-viz={id} /> }))

const Config = { schema: { Fields: [] }, defaults: {} } as never
const Review = { status: 'pending' } as never
const Base = { builtAt: '', Posts: { 'posts/a.md': { title: '글 제목', file: 'data/a.json' } }, Reviews: [], Candidates: [], Figures: [] }

const manifest = (Viz: unknown[]) => ({ ...Base, Viz }) as unknown as DraftsManifest

describe('작업대 목록', () => {
  it('알고리즘 시각화는 이름으로 나온다', () => {
    const Html = renderToStaticMarkup(<App manifest={manifest([{ id: 'algo-breadth-first-search', config: Config, review: Review, algo: 'breadth-first-search' }])} />)
    expect(Html).toContain('algo-breadth-first-search · 알고리즘 : Breadth First Search')
  })

  it('글 시각화는 지금처럼', () => {
    const Html = renderToStaticMarkup(
      <App
        manifest={manifest([
          { id: 'algo-breadth-first-search', config: Config, review: Review, algo: 'breadth-first-search' },
          { id: 'v1', config: Config, review: Review, post: 'posts/a.md' },
        ])}
      />,
    )
    expect(Html).toContain('v1 · 글 제목')
  })
})

describe('알고리즘 시각화 화면', () => {
  it('이름 제목과 시각화만 보이고 본문 칸 · 탭은 없다', () => {
    const Html = renderToStaticMarkup(<App manifest={manifest([{ id: 'algo-breadth-first-search', config: Config, review: Review, algo: 'breadth-first-search' }])} />)
    expect(Html).toContain('<h1 class="algo-title">Breadth First Search</h1>')
    expect(Html).toContain('data-viz="algo-breadth-first-search"')
    expect(Html).not.toContain('pane-post')
    expect(Html).not.toContain('class="tabs"')
  })
})

describe('다시 그린 그림 화면', () => {
  it('원본 | 다시 그린 그림 두 칸과 전환 탭, 검토 막대가 나온다', () => {
    const Fig = { id: 'net-x', post: 'posts/a.md', title: '글 제목', caption: '프레임 구조', original: 'img/frame-1234.png', html: '<figure class="fig" data-figure="net-x"></figure>' }
    const Html = renderToStaticMarkup(<App manifest={{ ...manifest([]), Figures: [Fig] }} />)
    expect(Html).toContain('<optgroup label="다시 그린 그림">')
    expect(Html).toContain('net-x · 글 제목')
    expect(Html).toContain('class="panes review-panes fig-panes" data-tab="post"')
    expect(Html).toContain('src="img/frame-1234.png"')
    expect(Html).toContain('data-figure="net-x"')
    expect(Html).toContain('>다시 그린 그림</button>')
    expect(Html).toContain('data-act="approved"')
  })
})

describe('시안 넘기기', () => {
  it('처음 시안 : 이전은 막히고 다음은 열린다, 1 / 전체', () => {
    const Fig = { id: 'net-x', post: 'posts/a.md', title: '글 제목', caption: '', original: 'img/a.png', html: '' }
    const Html = renderToStaticMarkup(<App manifest={{ ...manifest([{ id: 'v1', config: Config, review: Review, post: 'posts/a.md' }]), Figures: [Fig] }} />)
    expect(Html).toMatch(/aria-label="이전 시안" disabled=""/)
    expect(Html).not.toMatch(/aria-label="다음 시안" disabled=""/)
    expect(Html.replace(/<!-- -->/g, '')).toContain('pager-at">1 / 2<')
  })
})
