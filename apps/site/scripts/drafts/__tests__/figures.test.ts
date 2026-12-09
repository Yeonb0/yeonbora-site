import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { figureReviewEdit, latestFigureReview, latestReview } from '../../../src/drafts/edits'
import type { LoadedFigure } from '../../../src/figures/render'
import type { ReviewStatus } from '../../../src/viz/types'
import { applyEdits, type Repo } from '../apply'
import { collectFigures } from '../collect-figures'
import { Base, makeSite } from './fixture'

const Box = () => createElement('div', { className: 'fig-t-box' }, 'Flag')
const Review = (status: ReviewStatus, post = 'posts/jekyll/sample') => JSON.stringify({ status, post, note: '', updated: '2026-12-09' })
const loader = (status: ReviewStatus, post = 'posts/jekyll/sample') => (id: string): LoadedFigure | undefined =>
  id === 't' ? { Component: Box, css: '', review: JSON.parse(Review(status, post)) } : undefined

const PostWith = (block: string) => (Base['src/content/posts/jekyll/sample.md'] as string).replace('![](../../_assets/jekyll/p.png)\n', `![프레임](../../_assets/jekyll/p.png)\n${block}`)
const Block = '```figure t\nreplaces: p.png\ncaption: 프레임 구조\n```\n'

describe('collectFigures', () => {
  const site = (status: ReviewStatus, post = PostWith(Block)) => makeSite({ ...Base, 'src/content/posts/jekyll/sample.md': post, 'src/figures/t/review.json': Review(status), 'src/content/_assets/jekyll/p.png': 'png' })

  it('pending 그림만 원래 그림 · figure HTML 과 함께 모은다', () => {
    const [F, ...Rest] = collectFigures(site('pending'), loader('pending'))
    expect(Rest).toEqual([])
    expect(F).toMatchObject({ id: 't', post: 'posts/jekyll/sample', title: '샘플 글', caption: '프레임 구조' })
    expect(F.image?.replace(/\\/g, '/')).toMatch(/_assets\/jekyll\/p\.png$/)
    expect(F.html).toContain('data-figure="t"')
    expect(F.html).toContain('aria-label="프레임"')
    expect(collectFigures(site('approved'), loader('approved'))).toEqual([])
  })

  it('블록이 없거나 바로 앞 그림이 다르면 멈춘다', () => {
    expect(() => collectFigures(site('pending', PostWith('')), loader('pending'))).toThrow(/figure t .*figure 블록이 없음/)
    expect(() => collectFigures(site('pending', PostWith(Block.replace('p.png', 'q.png'))), loader('pending'))).toThrow(/replaces 그림 \(q\.png\)/)
    expect(() => collectFigures(site('pending'), () => undefined)).toThrow(/registry 에 없음/)
  })
})

describe('figure 검토 기록', () => {
  it('figureId 로 따로 고르고 시각화 검토와 섞이지 않는다', () => {
    const E = [{ ...figureReviewEdit('t', 'approved', '좋음'), at: '1' }]
    expect(E[0]).toMatchObject({ kind: 'review', vizId: '', figureId: 't' })
    expect(latestFigureReview(E, 't')?.note).toBe('좋음')
    expect(latestReview(E, '')).toBeUndefined()
  })

  it('반영하면 그림 review.json 만 바꾼다', () => {
    const Repo: Repo = { Configs: {}, Reviews: {}, Posts: {}, FigureReviews: { t: JSON.parse(Review('pending')) } }
    const R = applyEdits(Repo, [{ ...figureReviewEdit('t', 'rejected', '칸 너비'), at: '1', id: 'a' }, { ...figureReviewEdit('gone', 'approved', ''), at: '2', id: 'b' }], '2026-12-09')
    expect(R.Repo.FigureReviews!.t).toMatchObject({ status: 'rejected', note: '칸 너비', updated: '2026-12-09' })
    expect(R.Applied).toEqual(['a'])
    expect(R.Skipped).toEqual([{ id: 'b', reason: '없는 그림 : gone' }])
  })
})
