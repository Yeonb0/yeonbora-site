import { describe, expect, it } from 'vitest'
import { buildDays, commitLines, MaxLines, parseCommit, summarize, type Entry } from '../days'
import { mergeCommits, parseLog } from '../commits'

const post = (date: string, title: string, topic?: string, series?: string): Entry => ({ kind: 'b', date, title, topic, series })
const note = (date: string, title: string, topic?: string): Entry => ({ kind: 'w', date, title, topic })
const commit = (date: string, title: string): Entry => ({ kind: 'c', date, title })

describe('buildDays', () => {
  it('기록이 있는 날만 오래된 날부터 묶는다', () => {
    const Days = buildDays([post('2026-10-13', 'A'), commit('2026-11-24', 'feat(hub) : x'), note('2026-10-13', 'B')])
    expect(Days.map((d) => d.date)).toEqual(['2026-10-13', '2026-11-24'])
    expect(Days[0].items.b).toHaveLength(1)
    expect(Days[0].items.w).toHaveLength(1)
    expect(Days[0].items.c).toHaveLength(0)
  })
})

describe('summarize', () => {
  it('시리즈 글 하나는 제목과 시리즈 이름으로 한 줄', () => {
    const L = summarize('d', [post('d', '[OS] 12_세그멘테이션', 'os', '운영체제 : 아주 쉬운 세 가지 이야기')])
    expect(L).toEqual([{ kind: 'b', text: '「세그멘테이션」 글을 썼다', sub: '운영체제 : 아주 쉬운 세 가지 이야기' }])
  })
  it('BOJ 는 개수로 묶고, 나머지는 시리즈마다 한 줄', () => {
    const L = summarize('d', [post('d', 'a', 'boj'), post('d', 'b', 'boj'), post('d', 'Heaps', 'data-structure', '자료구조'), post('d', 'Trees', 'data-structure', '자료구조')])
    expect(L.map((l) => l.text)).toEqual(['문제 2개를 풀고 풀이를 남겼다', '「Heaps」 외 1편을 정리했다'])
  })
  it('위키는 늘 한 줄 : 개수 + 많은 주제 두 개', () => {
    const L = summarize('d', [note('d', 'x', 'network'), note('d', 'y', 'network'), note('d', 'z', 'ml'), note('d', 'w', 'web')])
    expect(L).toEqual([{ kind: 'w', text: '노트 4개를 더했다', sub: '네트워크 · 머신러닝 외 1개 주제' }])
    expect(summarize('d', [note('d', 'z', 'ml')])).toEqual([{ kind: 'w', text: '「z」 노트를 더했다', sub: '머신러닝' }])
  })
  it('직접 쓴 요약이 있으면 커밋 자동 요약 대신 쓴다', () => {
    const L = summarize('d', [commit('d', 'feat(hub) : x')], { d: [{ text: '허브를 만들었다' }] })
    expect(L).toEqual([{ kind: 'c', text: '허브를 만들었다' }])
  })
  it(`${MaxLines}줄이 넘으면 넘치는 블로그 시리즈를 한 줄로 묶는다`, () => {
    const L = summarize('d', [...['a', 'b', 'c', 'd', 'e'].map((t) => post('d', t, undefined, `시리즈 ${t}`)), post('d', 'e2', undefined, '시리즈 e'), note('d', 'n', 'ml')])
    expect(L).toHaveLength(MaxLines)
    expect(L[2]).toEqual({ kind: 'b', text: '글 4편을 더 정리했다', sub: '시리즈 c · 시리즈 d 외 1개 시리즈' })
    expect(L.at(-1)!.kind).toBe('w')
  })
  it('커밋 줄이 많으면 블로그는 한 줄', () => {
    const L = summarize('d', [post('d', 'a', undefined, 'A'), post('d', 'b', undefined, 'B')], { d: [{ text: '1' }, { text: '2' }, { text: '3' }] })
    expect(L.at(-1)).toEqual({ kind: 'b', text: '글 2편을 썼다', sub: 'A · B' })
  })
})

describe('commitLines', () => {
  it('범위별로 묶어 많은 순서로 두 줄, Merge 는 세지 않는다', () => {
    const L = commitLines(['migrate(notion) : a', 'migrate(notion) : b', 'feat(wiki) : c', 'feat(hub) : d', 'Merge pull request #1 from x'])
    expect(L).toEqual([
      { kind: 'c', text: 'Notion 글을 옮겼다', sub: '커밋 2개' },
      { kind: 'c', text: '위키 작업을 했다', sub: '커밋 1개' },
    ])
  })
  it('범위를 모르면 개수만', () => {
    expect(commitLines(['그냥 고침', 'Merge branch x'])).toEqual([{ kind: 'c', text: '커밋 2개를 남겼다' }])
  })
  it('parseCommit', () => {
    expect(parseCommit('fix(viz, drafts) : x')).toEqual({ type: 'fix', scope: 'viz' })
    expect(parseCommit('docs : x')).toEqual({ type: 'docs', scope: undefined })
  })
})

describe('commits', () => {
  it('git log 줄을 읽고 해시로 합친다', () => {
    const A = parseLog('h1\x1f2026-12-01\x1fa\nbad line\nh2\x1f2026-11-30\x1fb\n')
    expect(A).toHaveLength(2)
    const M = mergeCommits(A, [{ hash: 'h2', date: '2026-11-30', subject: 'b' }, { hash: 'h0', date: '2026-11-01', subject: 'z' }])
    expect(M.map((c) => c.hash)).toEqual(['h1', 'h2', 'h0'])
  })
})
