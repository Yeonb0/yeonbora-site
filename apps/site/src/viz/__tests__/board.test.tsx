import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { boardText, BoardViz, itemAt, type Board } from '../board'
import { ChecksumNotes, ChecksumWrap } from '../checksum-wrap/board'
import { CrcBinary, CrcNotes } from '../crc-division/board'
import { CrcPoly, CrcPolyNotes } from '../crc-poly/board'

const Boards: Record<string, Board> = { 'checksum-wrap': ChecksumWrap, 'crc-division': CrcBinary, 'crc-poly': CrcPoly }

describe.each(Object.entries(Boards))('계산 판 %s', (_id, B) => {
  it('id 는 겹치지 않고, 장면 · 자리 표시는 범위 안 · 순서대로', () => {
    expect(new Set(B.items.map((i) => i.id)).size).toBe(B.items.length)
    for (const it of B.items) {
      expect(it.from).toBeGreaterThanOrEqual(0)
      expect(it.from).toBeLessThan(B.scenes)
      const Ks = (it.marks ?? []).map((m) => m.k)
      expect(Ks).toEqual([...Ks].sort((a, b) => a - b))
      for (let k = 0; k < B.scenes; k++) {
        const S = itemAt(it, k)
        expect(S.x).toBeGreaterThanOrEqual(0)
        expect(S.x).toBeLessThanOrEqual(B.w)
        expect(S.y).toBeGreaterThanOrEqual(0)
        expect(S.y).toBeLessThanOrEqual(B.h)
      }
    }
  })

  it('장면마다 새로 보이는 것이 있다', () => {
    for (let k = 0; k < B.scenes; k++) expect(B.items.some((i) => i.from === k)).toBe(true)
  })
})

describe('장면 설명 한 줄', () => {
  it.each([
    ['checksum-wrap', ChecksumNotes, [ChecksumWrap]],
    ['crc-division', CrcNotes, [CrcBinary]],
    ['crc-poly', CrcPolyNotes, [CrcBinary, CrcPoly]],
  ] as const)('%s : 장면 수만큼, 빈 줄 없이', (_id, Notes, Bs) => {
    for (const B of Bs) expect(Notes.length).toBe(B.scenes)
    for (const N of Notes) expect(N.trim().length).toBeGreaterThan(0)
  })
})

describe('계산 판 내용 (원본 손글씨)', () => {
  it('checksum : 36 → 1001, 63 → 1100', () => {
    const End = boardText(ChecksumWrap, ChecksumWrap.scenes - 1)
    expect(End).toContain('1001')
    expect(End).toContain('1100')
    expect(boardText(ChecksumWrap, 0)).not.toContain('36')
  })
  it('checksum : 떼어 낸 윗자리를 그대로 베낀다 (36 은 0100 + 10, 63 은 1111 + 11)', () => {
    const Hi = (p: string) => ChecksumWrap.items.filter((i) => i.id.startsWith(p)).map((i) => i.t).join('')
    expect(Hi('a-hi')).toBe('10')
    expect(Hi('a-lo')).toBe('0100')
    expect(Hi('b-hi')).toBe('111')
  })
  it('CRC : 나머지 110 · codeword 1001110', () => {
    const End = boardText(CrcBinary, CrcBinary.scenes - 1).replace(/ /g, '')
    expect(End).toContain('1001110')
    expect(boardText(CrcBinary, 0)).not.toContain('remainder')
  })
  it('첫 장면을 그리고 1 / N 을 보인다', () => {
    const Html = renderToStaticMarkup(<BoardViz boards={[CrcBinary, CrcPoly]} values={{ speed: 1, size: 460, loop: false }} />)
    expect(Html).toContain('<svg')
    expect(Html).toMatch(/\/\s*(<!-- -->)?\s*6/)
  })
})
