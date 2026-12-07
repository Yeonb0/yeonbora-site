import { describe, expect, it } from 'vitest'
import type { Features } from '../features'
import { findImages, resolveSrc } from '../find'
import { checkBacklog, classify, countTable, mergeBacklog, priorityOf, type FigureEntry, type Scanned } from '../inventory'

const Post = 'posts/jekyll/2026-01-01-a.md'

describe('findImages', () => {
  it('마크다운 그림 · <img> · ![[ ]] 를 줄 순서로 찾는다', () => {
    const Text = [
      '# 제목',
      '',
      '![프레임](../../_assets/jekyll/a/frame.png)',
      '',
      '<img src="../../_assets/jekyll/a/b.png" alt="비" style="width: 300px; height:120px">',
      '',
      '![[c.png|200]]',
    ].join('\n')
    const Found = findImages(Post, Text, new Map([['c.png', '_assets/obsidian/c.png']]))
    expect(Found.map((f) => [f.syntax, f.image, f.alt, f.line])).toEqual([
      ['markdown', '_assets/jekyll/a/frame.png', '프레임', 3],
      ['html', '_assets/jekyll/a/b.png', '비', 5],
      ['embed', '_assets/obsidian/c.png', '', 7],
    ])
    expect(Found[1]).toMatchObject({ attrWidth: 300, attrHeight: 120 })
    expect(Found[2]).toMatchObject({ attrWidth: 200 })
  })

  it('코드 블록 안 그림은 세지 않는다', () => {
    const Text = ['```md', '![x](../../_assets/x.png)', '![[y.png]]', '```', '', '`![[z.png]]`'].join('\n')
    expect(findImages(Post, Text)).toEqual([])
  })

  it('한글 · %인코딩 경로를 풀어 콘텐츠 기준으로 바꾼다', () => {
    expect(resolveSrc('posts/notion/a.md', '../../_assets/notion/%ED%95%9C/image.png')).toBe('_assets/notion/한/image.png')
    expect(resolveSrc(Post, 'https://x.y/a.png')).toBe('https://x.y/a.png')
  })
})

const Ft = (o: Partial<Features>): Features => ({ width: 400, height: 300, light: 0, dark: 0, colors: 50, sat: 0, ...o })

describe('classify', () => {
  it('파일 없음 · 장식 줄은 keep', () => {
    expect(classify(null).verdict).toBe('keep')
    expect(classify(Ft({ width: 2096, height: 58, light: 0.98 }))).toMatchObject({ kind: 'other', verdict: 'keep' })
  })
  it('어두운 화면 캡처는 text, 밝은 도식은 check', () => {
    expect(classify(Ft({ dark: 0.8 }))).toMatchObject({ kind: 'code-shot', verdict: 'text' })
    expect(classify(Ft({ light: 0.8 }))).toMatchObject({ kind: 'diagram', verdict: 'check' })
  })
  it('중요도 : text · 작은 글씨는 high, keep 은 low', () => {
    expect(priorityOf({ verdict: 'text', reason: '' })).toBe('high')
    expect(priorityOf({ verdict: 'css', reason: '표 (작은 글씨)' })).toBe('high')
    expect(priorityOf({ verdict: 'svg', reason: '' })).toBe('mid')
    expect(priorityOf({ verdict: 'keep', reason: '' })).toBe('low')
  })
})

const S = (post: string, image: string, o: Partial<Features> = {}): Scanned => ({
  post,
  found: { image, alt: '', line: 1, attrWidth: null, attrHeight: null, syntax: 'markdown' },
  features: Ft({ light: 0.8, ...o }),
})

describe('mergeBacklog', () => {
  it('새 그림은 출처 접두어로 번호를 매기고 규칙으로 추정한다', () => {
    const { Entries, added } = mergeBacklog([], [S('posts/jekyll/a', '_assets/jekyll/a/1.png'), S('posts/notion/b', '_assets/notion/b/1.png')])
    expect(added).toBe(2)
    expect(Entries.map((e) => e.id)).toEqual(['jk-0001', 'nt-0001'])
    expect(Entries[0]).toMatchObject({ verdict: 'check', status: 'open', figureId: null, width: 400 })
  })

  it('있던 항목은 판정을 지키고, 번호는 다시 쓰지 않는다', () => {
    const First = mergeBacklog([], [S('posts/jekyll/a', '_assets/1.png'), S('posts/jekyll/a', '_assets/2.png')]).Entries
    const Edited: FigureEntry[] = First.map((e, i) => (i === 0 ? { ...e, kind: 'table', verdict: 'css', reason: '직접 봄 : 표', status: 'chosen' } : e))
    // 2.png 가 빠지고 3.png 가 새로 생김
    const R = mergeBacklog(Edited, [S('posts/jekyll/a', '_assets/1.png'), S('posts/jekyll/a', '_assets/3.png')])
    expect(R.Entries[0]).toMatchObject({ id: 'jk-0001', kind: 'table', verdict: 'css', status: 'chosen' })
    expect(R.Entries[1].id).toBe('jk-0003')
    expect(R.Removed.map((e) => e.id)).toEqual(['jk-0002'])
  })

  it('같은 글에 같은 그림이 두 번 나오면 따로 센다', () => {
    const R = mergeBacklog([], [S('posts/jekyll/a', '_assets/1.png'), S('posts/jekyll/a', '_assets/1.png')])
    expect(R.Entries.map((e) => e.id)).toEqual(['jk-0001', 'jk-0002'])
    expect(mergeBacklog(R.Entries, [S('posts/jekyll/a', '_assets/1.png'), S('posts/jekyll/a', '_assets/1.png')]).kept).toBe(2)
  })
})

describe('checkBacklog · countTable', () => {
  const E = mergeBacklog([], [S('posts/jekyll/a', '_assets/1.png')]).Entries[0]
  it('built 인데 figureId 가 없으면 알린다', () => {
    expect(checkBacklog([{ ...E, status: 'built' }])).toEqual(['jk-0001 : built 인데 figureId 없음'])
    expect(checkBacklog([E, E])).toEqual(['jk-0001 : id 중복'])
  })
  it('kind × verdict 표', () => {
    const T = countTable([E])
    expect(T).toContain('| diagram | 0 | 0 | 0 | 0 | 1 | 1 |')
    expect(T).toContain('| 합 | 0 | 0 | 0 | 0 | 1 | 1 |')
  })
})
