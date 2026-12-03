import { describe, expect, it } from 'vitest'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdtempSync } from 'node:fs'
import { writeBacklog } from '../../viz/backlog'
import { C, GbnFiles, P } from '../../viz/__tests__/fixture'
import { collectCandidates, collectPending, collectReviews } from '../collect'
import { Base, makeSite } from './fixture'

describe('collectPending', () => {
  it('keeps only pending viz', () => {
    const R = collectPending(makeSite(Base))
    expect(R.Viz.map((v) => v.id)).toEqual(['demo'])
    expect(R.Viz[0].config.speed.value).toBe(1)
    expect(R.postPaths).toEqual(['posts/jekyll/sample'])
  })

  it('throws with viz id when post missing', () => {
    const Site = makeSite({ ...Base, 'src/viz/demo/review.json': JSON.stringify({ status: 'pending', post: 'posts/jekyll/none', note: '', updated: '' }) })
    expect(() => collectPending(Site)).toThrow(/demo/)
  })

  it('throws when post has no block for viz', () => {
    const Site = makeSite({ ...Base, 'src/content/posts/jekyll/sample.md': '---\ntitle: x\n---\n\n본문\n' })
    expect(() => collectPending(Site)).toThrow(/demo/)
  })
})

describe('collectPending algo', () => {
  const Algo = (review: object) => makeSite({ ...Base, 'src/viz/algo-x/review.json': JSON.stringify(review), 'src/viz/algo-x/config.json': JSON.stringify({}) })
  const Find = (R: ReturnType<typeof collectPending>) => R.Viz.find((v) => v.id === 'algo-x')!

  it('알고리즘 시각화는 글 없이 모인다', () => {
    const R = collectPending(Algo({ status: 'pending', algo: 'breadth-first-search', note: '', updated: '2026-12-03' }))
    expect(Find(R).algo).toBe('breadth-first-search')
    expect(Find(R).post).toBeUndefined()
    expect(R.postPaths).toEqual(['posts/jekyll/sample'])
  })

  it('없는 slug 면 멈춘다', () => {
    expect(() => collectPending(Algo({ status: 'pending', algo: 'bfs', note: '', updated: '' }))).toThrow('viz algo-x : 없는 알고리즘 (bfs)')
  })

  it('글도 알고리즘도 없으면 멈춘다', () => {
    expect(() => collectPending(Algo({ status: 'pending', note: '', updated: '' }))).toThrow('viz algo-x : review.json 에 post 나 algo 가 없음')
  })
})

describe('collectReviews', () => {
  it('collects pending handwritten posts with scans', () => {
    const Root = makeSite(Base)
    const R = collectReviews(Root, join(Root, 'raw'))
    expect(R.Reviews.map((r) => r.post)).toEqual(['posts/goodnotes/os 3장'])
    expect(R.Reviews[0].title).toBe('운영체제 3장')
    expect(R.Reviews[0].scans[0].file).toMatch(/p 01\.png$/)
    expect(R.Reviews[0].scans[1].file).toBeNull()
    expect(R.Warnings).toEqual(['posts/goodnotes/os 3장 : raw:goodnotes/os/p02.png 없음'])
  })

  it('finds raw scans under the raw folder', () => {
    const Root = makeSite({ ...Base, 'raw/goodnotes/os/p02.png': 'png2' })
    const R = collectReviews(Root, join(Root, 'raw'))
    expect(R.Reviews[0].scans[1]).toEqual({ ref: 'raw:goodnotes/os/p02.png', file: join(Root, 'raw/goodnotes/os/p02.png') })
    expect(R.Warnings).toEqual([])
  })

  it('throws when an _assets scan is missing', () => {
    const Root = makeSite({ ...Base, 'src/content/_assets/goodnotes/os/p 01.png': undefined })
    expect(() => collectReviews(Root, join(Root, 'raw'))).toThrow('goodnotes/os/p 01.png')
  })
})

describe('collectCandidates', () => {
  const setup = () => ({ Root: makeSite({ ...Base, ...GbnFiles }), File: join(mkdtempSync(join(tmpdir(), 'bl-')), 'viz-backlog.json') })

  it('collects open candidates with block index, warns on lost anchor', () => {
    const { Root, File } = setup()
    writeBacklog(File, [C({ id: 'net-0001' }), C({ id: 'net-0002', anchor: '지워진 문단' }), C({ id: 'net-0003', status: 'skipped' })])
    const R = collectCandidates(Root, File)
    expect(R.Candidates).toEqual([{ id: 'net-0001', post: P, title: 'Go-Back-N', block: 0, reason: 'r', idea: 'i' }])
    expect(R.Warnings).toEqual([`net-0002 : anchor 를 찾지 못해 뺌 (${P})`])
  })

  it('warns when post is missing, and handles absent file', () => {
    const { Root, File } = setup()
    expect(collectCandidates(Root, File)).toEqual({ Candidates: [], Warnings: [] })
    writeBacklog(File, [C({ id: 'net-0004', post: 'wiki/none' })])
    expect(collectCandidates(Root, File).Warnings).toEqual(['net-0004 : 글 없음 (wiki/none)'])
  })
})
