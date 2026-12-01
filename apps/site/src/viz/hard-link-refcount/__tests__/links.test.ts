import { describe, expect, it } from 'vitest'
import { frames, linkCount, parse } from '../links'

const Script = parse('echo hello > file\nln file file2\nln file2 file3\nrm file\nrm file2\nrm file3')

describe('frames', () => {
  it('책 표 : 연결 횟수 1 → 2 → 3 → 2 → 1 → 0', () => {
    const F = frames(Script)
    const Ino = 67158084
    expect(F.slice(1).map((s) => linkCount(s, Ino))).toEqual([1, 2, 3, 2, 1, 0])
  })
  it('맨 처음은 빈 상태', () => {
    expect(frames(Script)[0]).toMatchObject({ names: {}, inodes: {} })
  })
  it('0 이 될 때만 아이노드를 해제한다', () => {
    const F = frames(Script)
    expect(F.slice(1).map((s) => s.freed)).toEqual([null, null, null, null, null, 67158084])
    expect(F[5].inodes[67158084]).toBe('hello')
    expect(F[6].inodes).toEqual({})
  })
  it('같은 아이노드를 가리키는 이름들', () => {
    const F = frames(Script)
    expect(new Set(Object.values(F[3].names)).size).toBe(1)
  })
  it('새 파일은 새 아이노드 번호', () => {
    const F = frames(parse('echo a > x\necho b > y'))
    expect(F[2].names.x).not.toBe(F[2].names.y)
  })
  it('잘못된 명령은 오류', () => {
    expect(() => frames(parse('rm nothing'))).toThrow()
    expect(() => frames(parse('cp a b'))).toThrow()
    expect(() => frames(parse('echo a > x\nln x x'))).toThrow()
  })
  it('빈 줄은 건너뛰고 ; 로도 나눈다', () => {
    expect(parse('a\n\n  b  \n')).toEqual(['a', 'b'])
    expect(parse('echo hi > f; ln f g')).toEqual(['echo hi > f', 'ln f g'])
  })
})
