import { describe, expect, it } from 'vitest'
import { join } from 'node:path'
import { collectPending, collectReviews } from '../collect'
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
