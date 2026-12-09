import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { Role, contrast } from '../../viz/palette'
import { figureIds, loadFigure } from '../load'
import { Figures } from '../registry'
import { FigureIdRe, renderFigure } from '../render'

const Dir = fileURLToPath(new URL('..', import.meta.url))
const Ids = figureIds(Dir)

describe('src/figures', () => {
  it('폴더와 registry 가 같다', () => {
    expect(Object.keys(Figures).sort()).toEqual(Ids)
  })

  it.each(Ids)('%s : id · 검토 · 색 · 클래스 규칙', (id) => {
    expect(id).toMatch(FigureIdRe)
    const F = loadFigure(Dir, id)!
    expect(['pending', 'approved', 'rejected']).toContain(F.review.status)
    expect(F.review.post).toMatch(/^posts\//)
    // 색은 팔레트 Role 변수로만 : 색 코드를 새로 쓰지 않는다
    expect(F.css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i)
    for (const M of F.css.matchAll(/var\(--fig-([a-z-]+)\)/g)) expect(`--fig-${M[1]}`).toMatch(/^--fig-(bg|fg|dim|line|primary|primary-deep|primary-soft|point|on-point|navy-point|navy-text)$/)
    // 클래스 이름은 fig-<id>- 로 시작
    const Html = renderFigure(id, F, '', '')
    for (const M of Html.matchAll(/class="([^"]*)"/g)) for (const C of M[1].split(/\s+/)) if (!['fig', 'fig-body'].includes(C)) expect(C.startsWith(`fig-${id}-`)).toBe(true)
    for (const M of F.css.matchAll(/\.(fig-[a-z0-9-]+)/g)) expect(M[1].startsWith(`fig-${id}-`)).toBe(true)
    // 클라이언트 JS 없음
    expect(Html).not.toMatch(/<script|\son[a-z]+=/i)
    // svg 크기는 inline style 로 (.bora-post svg 규칙을 피한다)
    for (const M of Html.matchAll(/<svg\b[^>]*>/g)) expect(M[0]).toMatch(/style="[^"]*width/)
    expect(readFileSync(join(Dir, id, 'index.tsx'), 'utf8')).not.toMatch(/useState|useEffect/)
  })

  it('쓰는 글자 · 칸 색 대비 (글자 4.5 이상, 선 · 채움 3 이상)', () => {
    expect(contrast(Role.fg, Role.bg)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(Role.dim, Role.bg)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(Role.navyText, Role.bg)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(Role.onPoint, Role.point)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(Role.fg, Role.line)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(Role.navyPoint, Role.bg)).toBeGreaterThanOrEqual(3)
    expect(contrast(Role.dim, Role.bg)).toBeGreaterThanOrEqual(3)
  })
})
