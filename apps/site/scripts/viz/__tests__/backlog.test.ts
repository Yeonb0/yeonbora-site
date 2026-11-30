import { describe, expect, it } from 'vitest'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { anchorBlock, checkBacklog, readBacklog, writeBacklog } from '../backlog'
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
      'net-0005 : 같은 글 같은 anchor 가 net-0001 에 있음',
    ])
  })

  it('ignores skipped candidates and accepts built with existing viz', () => {
    expect(checkBacklog(Root, [
      C({ status: 'skipped', anchor: '지워진 문단' }),
      C({ id: 'net-0002', status: 'built', vizId: 'gbn' }),
    ])).toEqual([])
  })
})

describe('read / write', () => {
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
