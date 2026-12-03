import { describe, expect, it } from 'vitest'
import { applyEdits, setReviewFront, type Repo, type StoredEdit } from '../apply'
import { bodyEdit, candidateEdit, postReviewEdit, type Edit } from '../../../src/drafts/edits'
import type { Candidate } from '../../viz/backlog'

const repo = (): Repo => ({
  Configs: { v: { speed: { type: 'range', min: 0, max: 3, step: 0.5, value: 1, label: '속도' } } },
  Reviews: { v: { status: 'pending', post: 'posts/a', note: '', updated: '2026-11-01' } },
  Posts: { 'posts/a': '---\ntitle: a\n---\n\n첫 문단\n\n둘째 문단\n\n둘째 문단\n' },
})

let n = 0
const E = (e: Partial<Edit> & { kind: Edit['kind'] }, at: string): Edit & { id: string } => ({ vizId: 'v', applied: false, at, id: `e${n++}`, ...e }) as Edit & { id: string }

describe('applyEdits', () => {
  it('last write wins', () => {
    const R = applyEdits(repo(), [E({ kind: 'config', key: 'speed', value: 0.5 }, '1'), E({ kind: 'config', key: 'speed', value: 2 }, '2'), E({ kind: 'config', key: 'speed', value: 1.5 }, '3')], '2026-11-27')
    expect(R.Repo.Configs.v.speed.value).toBe(1.5)
    expect(R.Applied).toHaveLength(3)
  })

  it('sorts by at before applying', () => {
    const R = applyEdits(repo(), [E({ kind: 'config', key: 'speed', value: 1.5 }, '3'), E({ kind: 'config', key: 'speed', value: 0.5 }, '1')], '2026-11-27')
    expect(R.Repo.Configs.v.speed.value).toBe(1.5)
  })

  it('skips out of range, unknown key, unknown viz', () => {
    const Bad = [E({ kind: 'config', key: 'speed', value: 9 }, '1'), E({ kind: 'config', key: 'nope', value: 1 }, '2'), E({ kind: 'config', key: 'speed', value: 1, vizId: 'gone' } as Partial<Edit> & { kind: 'config' }, '3')]
    const R = applyEdits(repo(), Bad, '2026-11-27')
    expect(R.Applied).toEqual([])
    expect(R.Skipped.map((s) => s.id)).toEqual(Bad.map((b) => b.id))
    expect(R.Repo.Configs.v.speed.value).toBe(1)
  })

  it('body replaces only when find occurs exactly once', () => {
    const Once = E({ kind: 'body', post: 'posts/a', find: '첫 문단', replace: '첫 문단 (고침)' }, '1')
    const Twice = E({ kind: 'body', post: 'posts/a', find: '둘째 문단', replace: 'x' }, '2')
    const None = E({ kind: 'body', post: 'posts/a', find: '없는 문단', replace: 'x' }, '3')
    const R = applyEdits(repo(), [Once, Twice, None], '2026-11-27')
    expect(R.Repo.Posts['posts/a']).toContain('첫 문단 (고침)\n')
    expect(R.Repo.Posts['posts/a']).toContain('둘째 문단\n\n둘째 문단')
    expect(R.Applied).toEqual([Once.id])
    expect(R.Skipped.map((s) => s.id)).toEqual([Twice.id, None.id])
  })

  it('same block edited twice keeps last and marks both applied', () => {
    const A = E({ kind: 'body', post: 'posts/a', find: '첫 문단', replace: '하나' }, '1')
    const B = E({ kind: 'body', post: 'posts/a', find: '첫 문단', replace: '둘' }, '2')
    const R = applyEdits(repo(), [A, B], '2026-11-27')
    expect(R.Repo.Posts['posts/a']).toContain('\n둘\n')
    expect(R.Applied.sort()).toEqual([A.id, B.id].sort())
  })

  it('review rejected with note updates review.json', () => {
    const R = applyEdits(repo(), [E({ kind: 'review', status: 'rejected', note: '색이 어두움' }, '1')], '2026-11-27')
    expect(R.Repo.Reviews.v).toEqual({ status: 'rejected', post: 'posts/a', note: '색이 어두움', updated: '2026-11-27' })
  })

  it('review on an algo review keeps algo and adds no post', () => {
    const Base = repo()
    Base.Reviews.v = { status: 'pending', algo: 'breadth-first-search', note: '', updated: '2026-11-01' }
    const R = applyEdits(Base, [E({ kind: 'review', status: 'rejected', note: '다시' }, '1')], '2026-11-27')
    expect(R.Repo.Reviews.v).toEqual({ status: 'rejected', algo: 'breadth-first-search', note: '다시', updated: '2026-11-27' })
    expect('post' in R.Repo.Reviews.v).toBe(false)
  })

  it('ignores already applied edits', () => {
    const Done = { ...E({ kind: 'config', key: 'speed', value: 2 }, '1'), applied: { commit: 'abc', at: 'x' } } as Edit & { id: string }
    const R = applyEdits(repo(), [Done], '2026-11-27')
    expect(R.Applied).toEqual([])
    expect(R.Skipped).toEqual([])
    expect(R.Repo.Configs.v.speed.value).toBe(1)
  })

  it('text object keeps original key order', () => {
    const R0 = repo()
    R0.Configs.v.labels = { type: 'text', value: { input: 'a', output: 'b', count: 'c' }, label: '라벨' }
    const R = applyEdits(R0, [E({ kind: 'config', key: 'labels', value: { count: 'C', input: 'a', output: 'b' } }, '1')], '2026-11-27')
    expect(Object.keys(R.Repo.Configs.v.labels.value as object)).toEqual(['input', 'output', 'count'])
    expect((R.Repo.Configs.v.labels.value as Record<string, string>).count).toBe('C')
  })

  it('does not mutate input repo', () => {
    const Before = repo()
    applyEdits(Before, [E({ kind: 'config', key: 'speed', value: 2 }, '1')], '2026-11-27')
    expect(Before.Configs.v.speed.value).toBe(1)
  })
})

const Hw = '---\ntitle: a\nsource: goodnotes\ndate: 2025-03-02\ndraft: true\nreview: pending\nscans:\n  - goodnotes/a/p01.png\n---\n\n첫 문단\n'

describe('post review', () => {
  it('approve removes draft and keeps other lines', () => {
    expect(setReviewFront(Hw, 'approved', '')).toBe(Hw.replace('draft: true\n', '').replace('review: pending', 'review: approved'))
  })

  it('reject keeps draft and writes note', () => {
    const T = setReviewFront(Hw, 'rejected', "표 다시 : '열' 순서")
    expect(T).toContain('draft: true\nreview: rejected\nreviewNote: "표 다시 : \'열\' 순서"\n')
  })

  it('approve after reject drops the old note, reject again replaces it', () => {
    const Rej = setReviewFront(Hw, 'rejected', '첫 메모')
    expect(setReviewFront(Rej, 'rejected', '둘째')).toBe(Rej.replace('"첫 메모"', '"둘째"'))
    expect(setReviewFront(Rej, 'approved', '')).toBe(setReviewFront(Hw, 'approved', ''))
  })

  it('approve removes draft written with a comment or capitals', () => {
    for (const D of ['draft: true # 숨김', 'draft: True', 'draft:TRUE']) {
      const T = setReviewFront(Hw.replace('draft: true', D), 'approved', '')
      expect(T).not.toMatch(/^draft/m)
      expect(T).toContain('review: approved')
    }
  })

  it('refuses an approval that would leave draft on', () => {
    expect(() => setReviewFront(Hw.replace('draft: true', 'draft: !!bool true'), 'approved', '')).toThrow('draft')
  })

  it('only touches the frontmatter and needs a review line', () => {
    const Body = Hw + '\nreview: pending\ndraft: true\n'
    expect(setReviewFront(Body, 'approved', '').endsWith('\nreview: pending\ndraft: true\n')).toBe(true)
    expect(() => setReviewFront('---\ntitle: a\n---\n', 'approved', '')).toThrow('review')
  })

  it('approve is skipped when an earlier body edit on the post was skipped', () => {
    const R = applyEdits({ Configs: {}, Reviews: {}, Posts: { 'posts/h': Hw } }, [
      { ...bodyEdit('', 'posts/h', '없는 문단', 'x'), at: '1', id: 'b' },
      { ...postReviewEdit('posts/h', 'approved', ''), at: '2', id: 'r' },
    ], '2026-11-29')
    expect(R.Applied).toEqual([])
    expect(R.Skipped.map((s) => s.id)).toEqual(['b', 'r'])
    expect(R.Repo.Posts['posts/h']).toBe(Hw)
  })

  it('body edit then approve both apply', () => {
    const R = applyEdits({ Configs: {}, Reviews: {}, Posts: { 'posts/h': Hw } }, [
      { ...bodyEdit('', 'posts/h', '첫 문단', '고친 문단'), at: '1', id: 'b' },
      { ...postReviewEdit('posts/h', 'approved', ''), at: '2', id: 'r' },
    ], '2026-11-29')
    expect(R.Applied).toEqual(['b', 'r'])
    expect(R.Repo.Posts['posts/h']).not.toContain('draft: true')
    expect(R.Repo.Posts['posts/h']).toContain('고친 문단')
  })

  it('last post review wins, earlier ones count as applied', () => {
    const R = applyEdits({ Configs: {}, Reviews: {}, Posts: { 'posts/h': Hw } }, [
      { ...postReviewEdit('posts/h', 'rejected', '다시'), at: '1', id: 'r1' },
      { ...postReviewEdit('posts/h', 'approved', ''), at: '2', id: 'r2' },
    ], '2026-11-29')
    expect(R.Applied).toEqual(['r1', 'r2'])
    expect(R.Repo.Posts['posts/h']).toContain('review: approved')
  })

  it('skips a review for a missing post', () => {
    const R = applyEdits({ Configs: {}, Reviews: {}, Posts: {} }, [{ ...postReviewEdit('posts/x', 'approved', ''), at: '1', id: 'r' }], '2026-11-29')
    expect(R.Skipped).toEqual([{ id: 'r', reason: '없는 글 : posts/x' }])
  })
})

const Open = (id: string, status: Candidate['status'] = 'open'): Candidate => ({ id, area: 'a', post: 'p', anchor: 'x', reason: '', idea: '', priority: 'low', status, note: '', vizId: status === 'built' ? 'v' : null })
const Run = (Backlog: Candidate[] | undefined, Edits: StoredEdit[]) => applyEdits({ Configs: {}, Reviews: {}, Posts: {}, Backlog }, Edits, '2026-11-30')

describe('applyEdits candidate', () => {
  it('last choice wins, earlier ones applied together', () => {
    const R = Run([Open('net-0001')], [
      { ...candidateEdit('net-0001', 'build', ''), at: '1', id: 'a' },
      { ...candidateEdit('net-0001', 'skip', '글로 충분'), at: '2', id: 'b' },
    ])
    expect(R.Applied).toEqual(['a', 'b'])
    expect(R.Repo.Backlog![0]).toMatchObject({ status: 'skipped', note: '글로 충분' })
  })
  it('build sets chosen, unknown and built are skipped', () => {
    const R = Run([Open('net-0001'), Open('net-0002', 'built')], [
      { ...candidateEdit('net-0001', 'build', '창 크기 4'), at: '1', id: 'a' },
      { ...candidateEdit('net-0002', 'skip', ''), at: '2', id: 'b' },
      { ...candidateEdit('net-0009', 'build', ''), at: '3', id: 'c' },
    ])
    expect(R.Repo.Backlog!.map((c) => c.status)).toEqual(['chosen', 'built'])
    expect(R.Skipped).toEqual([{ id: 'b', reason: '이미 만든 후보 (net-0002)' }, { id: 'c', reason: '없는 후보 (net-0009)' }])
  })
  it('chosen can be changed again, no backlog skips all', () => {
    const R = Run([Open('net-0001', 'chosen')], [{ ...candidateEdit('net-0001', 'skip', 'x'), at: '1', id: 'a' }])
    expect(R.Repo.Backlog![0].status).toBe('skipped')
    const N = Run(undefined, [{ ...candidateEdit('net-0001', 'skip', ''), at: '1', id: 'a' }])
    expect(N.Skipped).toEqual([{ id: 'a', reason: '후보 목록 없음' }])
  })
})
