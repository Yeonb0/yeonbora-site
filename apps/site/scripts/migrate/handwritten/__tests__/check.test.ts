import { describe, expect, it } from 'vitest'
import { makeSite } from '../../../drafts/__tests__/fixture'
import { checkHandwritten } from '../check'

const front = (F: Record<string, unknown>) =>
  '---\ntitle: t\nfield: computer\ncontext: self\ndate: 2025-03-02\n' +
  Object.entries(F)
    .map(([k, v]) => (Array.isArray(v) ? `${k}:\n${v.map((x) => `  - ${x}`).join('\n')}` : `${k}: ${v}`))
    .join('\n') +
  '\n---\n'

describe('checkHandwritten', () => {
  it('reports missing scans, unclear in approved posts, raw images under _assets body links', () => {
    const Root = makeSite({
      'src/content/posts/paper/a.md': front({ source: 'paper', review: 'approved', scans: ['paper/a/p01.png'] }) + '\n본문\n%% unclear : 둘째 줄 %%\n',
      'src/content/posts/goodnotes/b.md': front({ source: 'goodnotes', draft: true, review: 'pending', scans: ['goodnotes/b/p01.png'] }) + '\n![](../../_assets/goodnotes/b/slide.png)\n',
      'src/content/_assets/goodnotes/b/p01.png': 'png',
      'src/content/_assets/goodnotes/b/slide.png': 'png',
    })
    const R = checkHandwritten(Root)
    expect(R.Problems).toEqual([
      'posts/goodnotes/b : 본문 그림 goodnotes/b/slide.png 이 scans 에 없음',
      'posts/paper/a : 원본 없음 paper/a/p01.png',
      'posts/paper/a : 승인된 글에 unclear 1곳',
    ])
  })

  it('counts posts and scans, ignores other sources and pending unclear', () => {
    const Root = makeSite({
      'src/content/posts/concepts/c.md': front({ source: 'concepts', draft: true, review: 'pending', scans: ['concepts/c/p01.png', 'raw:concepts/c/p02.png'] }) + '\n%% unclear : x %%\n![[p01.png]]\n',
      'src/content/_assets/concepts/c/p01.png': 'png',
      'src/content/posts/jekyll/j.md': front({ source: 'jekyll' }) + '\n%% unclear : 다른 출처 %%\n![](../../_assets/jekyll/x.png)\n',
    })
    expect(checkHandwritten(Root)).toEqual({ posts: 1, scans: 2, Problems: [] })
  })

  it('flags a raw scan that was copied under _assets and an obsidian embed not in scans', () => {
    const Root = makeSite({
      'src/content/posts/goodnotes/s.md': front({ source: 'goodnotes', scans: ['raw:goodnotes/s/p01.png'] }) + '\n![[slide 2.png]]\n%% unclear : y %%\n',
      'src/content/_assets/goodnotes/s/p01.png': 'png',
    })
    expect(checkHandwritten(Root).Problems).toEqual([
      'posts/goodnotes/s : raw 원본 goodnotes/s/p01.png 이 _assets 에 있음 (커밋하지 않는다)',
      'posts/goodnotes/s : 본문 그림 slide 2.png 이 scans 에 없음',
      'posts/goodnotes/s : 승인된 글에 unclear 1곳',
    ])
  })

  it('allows cropped figures in a crops folder next to the scans', () => {
    const Root = makeSite({
      'src/content/posts/goodnotes/k.md': front({ source: 'goodnotes', draft: true, review: 'pending', scans: ['goodnotes/k/p01.png'] }) + '\n![](../../_assets/goodnotes/k/crops/fig%201.png)\n![](../../_assets/goodnotes/other/crops/x.png)\n',
      'src/content/_assets/goodnotes/k/p01.png': 'png',
    })
    expect(checkHandwritten(Root).Problems).toEqual(['posts/goodnotes/k : 본문 그림 goodnotes/other/crops/x.png 이 scans 에 없음'])
  })
})
