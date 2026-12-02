import { describe, expect, it } from 'vitest'
import { Ramp } from '../../profile/planet'
import { Cols, Rows, buildCells, buildStars, render, step } from '../ascii'

const plain = (s: string) => s.replace(/<span class="star">(.)<\/span>/g, '$1')

describe('404 아스키', () => {
  it('세 숫자가 가로로 나란히 칸을 채운다', () => {
    const Cells = buildCells()
    expect(Cells.length).toBeGreaterThan(300)
    const Xs = new Set(Cells.map((c) => Math.floor(c.hx / (Cols / 3))))
    expect([...Xs].sort()).toEqual([0, 1, 2])
  })

  it('줄 수 · 칸 수가 맞고 subset 글꼴에 든 문자만 쓴다', () => {
    const Lines = plain(render(buildCells(), buildStars(), 1234, { x: -0.4, y: 0.7 })).split('\n')
    expect(Lines).toHaveLength(Rows)
    for (const L of Lines) expect([...L]).toHaveLength(Cols)
    for (const Ch of new Set(Lines.join(''))) expect(Ramp + '*').toContain(Ch)
  })

  it('밀려난 문자는 커서가 떠나면 제자리로 돌아온다', () => {
    const Cells = buildCells()
    const C = Cells[0]
    step(Cells, { x: C.hx + 1, y: C.hy })
    expect(C.x).not.toBe(C.hx)
    for (let i = 0; i < 400; i++) step(Cells, null)
    expect(C.x).toBe(C.hx)
    expect(C.y).toBe(C.hy)
  })

  it('별 자리는 매번 같다', () => {
    expect(buildStars()).toEqual(buildStars())
  })
})
