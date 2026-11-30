import { describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parse } from 'yaml'
import { anchorBlock, checkBacklog, insertVizBlock, readBacklog, runInsert, writeBacklog } from '../backlog'
import { makeSite } from '../../drafts/__tests__/fixture'
import { C, GbnFiles, P } from './fixture'

const Root = makeSite(GbnFiles)

describe('anchorBlock', () => {
  it('finds anchor block in a korean path', () => {
    expect(anchorBlock(Root, P, '송신 창이 밀린다.')).toBe(0)
    expect(anchorBlock(Root, P, 'ACK 가 온다.')).toBeNull()
  })
})

describe('checkBacklog', () => {
  it('reports backlog problems', () => {
    expect(checkBacklog(Root, [
      C({}),
      C({ id: 'net-0001', anchor: 'ACK 가 온다.' }),
      C({ id: 'net-0002', post: 'wiki/없는 글' }),
      C({ id: 'net-0003', anchor: '지워진 문단' }),
      C({ id: 'net-0004', status: 'built', vizId: 'nope' }),
      C({ id: 'net-0005' }),
    ])).toEqual([
      'net-0001 : id 중복',
      'net-0001 : anchor 가 한 블록으로 찾아지지 않음',
      'net-0002 : 글 없음 (wiki/없는 글)',
      'net-0003 : anchor 가 한 블록으로 찾아지지 않음',
      'net-0004 : built 인데 viz 없음 (nope)',
      'net-0004 : 글에 viz 블록 없음 (nope)',
      'net-0005 : 같은 글 같은 anchor 가 net-0001 에 있음',
    ])
  })

  it('ignores skipped candidates and accepts built when the post has the viz block', () => {
    const Site = makeSite({
      ...GbnFiles,
      [`src/content/${P}.md`]: `${GbnFiles[`src/content/${P}.md`]}\n\`\`\`viz gbn\ncaption: "c"\n\`\`\`\n`,
      'src/viz/gbn/index.tsx': 'x',
    })
    expect(checkBacklog(Site, [
      C({ status: 'skipped', anchor: '지워진 문단' }),
      C({ id: 'net-0002', status: 'built', vizId: 'gbn', anchor: '지워진 문단' }),
    ])).toEqual([])
  })

  it('built candidates : vizId null, bad format, missing viz block', () => {
    expect(checkBacklog(Root, [
      C({ id: 'net-0001', status: 'built', vizId: null }),
      C({ id: 'net-0002', status: 'built', vizId: 'Bad_Id' }),
      C({ id: 'net-0003', status: 'built', vizId: 'gbn' }),
    ])).toEqual([
      'net-0001 : vizId 없음',
      'net-0002 : vizId 형식이 아님 (Bad_Id)',
      'net-0003 : 글에 viz 블록 없음 (gbn)',
    ])
  })
})

describe('read / write', () => {
  it('priority : must be high, mid or low, high and mid are never open', () => {
    const Root = makeSite(GbnFiles)
    expect(checkBacklog(Root, [
      C({ id: 'net-0001', priority: 'high', status: 'chosen' }),
      C({ id: 'net-0002', anchor: 'ACK 가 온다.\n\nACK 가 온다.', priority: 'high', status: 'open' }),
      C({ id: 'net-0003', priority: 'top' as never, status: 'skipped' }),
      C({ id: 'net-0004', priority: 'mid', status: 'open', anchor: '타이머' }),
      C({ id: 'net-0005', priority: 'mid', status: 'skipped', anchor: '타이머' }),
    ])).toEqual([
      'net-0002 : anchor 가 한 블록으로 찾아지지 않음',
      'net-0002 : 상 · 중 (high · mid) 후보는 open 이 아니라 chosen 으로 둔다',
      'net-0003 : priority 가 high · mid · low 가 아님',
      'net-0004 : anchor 가 한 블록으로 찾아지지 않음',
      'net-0004 : 상 · 중 (high · mid) 후보는 open 이 아니라 chosen 으로 둔다',
    ])
  })

  it('round-trips keeping order, 2-space json and trailing newline', () => {
    const File = join(mkdtempSync(join(tmpdir(), 'viz-')), 'b.json')
    expect(readBacklog(File)).toEqual([])
    const Cands = [C({ id: 'net-0002' }), C({ id: 'net-0001' })]
    writeBacklog(File, Cands)
    expect(readBacklog(File)).toEqual(Cands)
    const Text = readFileSync(File, 'utf8')
    expect(Text.endsWith('}\n]\n')).toBe(true)
    expect(Text.startsWith('[\n  {\n    "id"')).toBe(true)
  })
})

describe('insertVizBlock', () => {
  const T = '---\ntitle: g\n---\n\n송신 창이 밀린다.\n\n타이머가 끝난다.\n'
  it('inserts viz block right after the anchor block', () => {
    expect(insertVizBlock(T, '송신 창이 밀린다.', 'gbn-window', '창이 밀리는 과정')).toBe('---\ntitle: g\n---\n\n송신 창이 밀린다.\n\n```viz gbn-window\ncaption: \"창이 밀리는 과정\"\n```\n\n타이머가 끝난다.\n')
  })
  it('two candidates in one post keep order', () => {
    const A = insertVizBlock(T, '타이머가 끝난다.', 'gbn-timer', 't')
    const B = insertVizBlock(A, '송신 창이 밀린다.', 'gbn-window', 'w')
    expect(B.indexOf('gbn-window')).toBeLessThan(B.indexOf('gbn-timer'))
    expect(B.endsWith('타이머가 끝난다.\n\n```viz gbn-timer\ncaption: \"t\"\n```\n')).toBe(true)
  })
  it('throws when anchor is not unique', () => {
    expect(() => insertVizBlock(T + '\n송신 창이 밀린다.\n', '송신 창이 밀린다.', 'x', 'c')).toThrow('anchor')
  })
  it('throws when anchor is missing or caption has a newline', () => {
    expect(() => insertVizBlock(T, '없는 문단', 'x', 'c')).toThrow('anchor')
    expect(() => insertVizBlock(T, '송신 창이 밀린다.', 'x', 'a\nb')).toThrow('caption')
  })
})

describe('insertVizBlock caption yaml', () => {
  const T = '---\ntitle: g\n---\n\n송신 창이 밀린다.\n'
  const Caption = (out: string) => (parse(out.match(/```viz [a-z-]+\n([\s\S]*?)\n```/)![1]) as { caption: string }).caption
  it.each(['창이 밀리는 과정 : 단계별', '#1 창', 'a "b" \\ c'])('round-trips %s', (c) => {
    expect(Caption(insertVizBlock(T, '송신 창이 밀린다.', 'gbn-window', c))).toBe(c)
  })
  it('ignores anchor text in the frontmatter', () => {
    const F = '---\ntitle: 송신 창이 밀린다.\n---\n\n송신 창이 밀린다.\n'
    const Out = insertVizBlock(F, '송신 창이 밀린다.', 'x', 'c')
    expect(Out.startsWith('---\ntitle: 송신 창이 밀린다.\n---\n\n송신 창이 밀린다.\n\n```viz x')).toBe(true)
    expect(() => insertVizBlock('---\ntitle: 송신 창이 밀린다.\n---\n\n다른 글\n', '송신 창이 밀린다.', 'x', 'c')).toThrow('anchor')
  })
  it('refuses when the post already has the viz block', () => {
    expect(() => insertVizBlock(`${T}\n\`\`\`viz gbn-window\ncaption: "c"\n\`\`\`\n`, '송신 창이 밀린다.', 'gbn-window', 'c')).toThrow('이미')
  })
})

describe('runInsert', () => {
  const Setup = (Extra: Record<string, string> = {}) => {
    const Site = makeSite({
      ...GbnFiles,
      'src/viz/gbn-window/index.tsx': 'x',
      'src/viz/gbn-window/config.json': '{}',
      ...Extra,
    })
    const File = join(Site, 'backlog.json')
    return { Site, File }
  }

  it('rejects a candidate that is not chosen and bad vizId, touching nothing', () => {
    const { Site, File } = Setup()
    writeBacklog(File, [C({ status: 'open' })])
    expect(() => runInsert(Site, File, 'net-0001', 'gbn-window', 'c', '2026-11-30')).toThrow('chosen')
    expect(() => runInsert(Site, File, 'net-0001', 'Bad_Id', 'c', '2026-11-30')).toThrow('형식')
    expect(readFileSync(join(Site, `src/content/${P}.md`), 'utf8')).toBe(GbnFiles[`src/content/${P}.md`])
    expect(existsSync(join(Site, 'src/viz/gbn-window/review.json'))).toBe(false)
  })

  it('builds : post gets the block, review.json is created, candidate becomes built', () => {
    const { Site, File } = Setup()
    writeBacklog(File, [C({ status: 'chosen' })])
    runInsert(Site, File, 'net-0001', 'gbn-window', '창이 밀림 : 단계', '2026-11-30')
    expect(readFileSync(join(Site, `src/content/${P}.md`), 'utf8')).toContain('```viz gbn-window\ncaption: "창이 밀림 : 단계"\n```')
    expect(JSON.parse(readFileSync(join(Site, 'src/viz/gbn-window/review.json'), 'utf8'))).toEqual({ status: 'pending', post: P, note: '', updated: '2026-11-30' })
    expect(readBacklog(File)[0]).toMatchObject({ status: 'built', vizId: 'gbn-window' })
  })

  it('keeps an existing review.json of the same post', () => {
    const Old = JSON.stringify({ status: 'approved', post: P, note: 'n', updated: '2026-01-01' })
    const { Site, File } = Setup({ 'src/viz/gbn-window/review.json': Old })
    writeBacklog(File, [C({ status: 'chosen' })])
    runInsert(Site, File, 'net-0001', 'gbn-window', 'c', '2026-11-30')
    expect(readFileSync(join(Site, 'src/viz/gbn-window/review.json'), 'utf8')).toBe(Old)
  })

  it('reuse : a high or mid candidate cannot reuse a viz of another post, writes nothing', () => {
    const { Site, File } = Setup({ 'src/viz/gbn-window/review.json': JSON.stringify({ status: 'approved', post: 'wiki/다른 글', note: '', updated: '2026-01-01' }) })
    writeBacklog(File, [C({ priority: 'high', status: 'chosen' }), C({ id: 'net-0002', priority: 'mid', status: 'chosen' })])
    expect(() => runInsert(Site, File, 'net-0001', 'gbn-window', 'c', '2026-11-30')).toThrow('다른 글의 viz (wiki/다른 글) 재사용은 하 (low) 후보만 : 작업대에서 위치를 고른 뒤 넣는다')
    expect(() => runInsert(Site, File, 'net-0002', 'gbn-window', 'c', '2026-11-30')).toThrow('재사용은 하 (low) 후보만')
    expect(readFileSync(join(Site, `src/content/${P}.md`), 'utf8')).toBe(GbnFiles[`src/content/${P}.md`])
    expect(readBacklog(File)[0].status).toBe('chosen')
  })

  it('reuse : a low candidate reuses a viz of another post, review.json untouched', () => {
    const Review = JSON.stringify({ status: 'approved', post: 'wiki/다른 글', note: '', updated: '2026-01-01' })
    const { Site, File } = Setup({ 'src/viz/gbn-window/review.json': Review })
    writeBacklog(File, [C({ priority: 'low', status: 'chosen' })])
    runInsert(Site, File, 'net-0001', 'gbn-window', 'c', '2026-11-30')
    expect(readFileSync(join(Site, `src/content/${P}.md`), 'utf8')).toContain('```viz gbn-window\n')
    expect(readFileSync(join(Site, 'src/viz/gbn-window/review.json'), 'utf8')).toBe(Review)
    expect(readBacklog(File)[0]).toMatchObject({ status: 'built', vizId: 'gbn-window' })
  })
})
