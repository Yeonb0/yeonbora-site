import { describe, expect, it } from 'vitest'
import { Projects, ProjectIds } from '../data'
import { Details } from '../details'
import { Glyph, textWidth } from '../font'

describe('Projects', () => {
  it('id 가 겹치지 않는다', () => {
    expect(new Set(ProjectIds).size).toBe(Projects.length)
  })

  it('색은 #rrggbb', () => {
    for (const p of Projects) expect(p.color).toMatch(/^#[0-9a-f]{6}$/)
  })

  it('여는 곳은 https 주소 또는 사이트 안 주소 (/ 로 시작)', () => {
    for (const p of Projects) expect(p.href).toMatch(/^(https:\/\/|\/(?!\/))/)
  })

  it('이름은 도트 글씨에 있는 글자로만 쓰고, 이름 캔버스 (200 칸) 안에 들어간다', () => {
    for (const p of Projects) {
      for (const ch of p.en) expect(Glyph[ch], `${p.en} 의 '${ch}'`).toBeDefined()
      expect(textWidth(p.en) + 1).toBeLessThanOrEqual(200)
    }
  })
})

describe('Details', () => {
  it('Layered Wiki 를 뺀 CD 마다 프로젝트 페이지 내용이 있다', () => {
    const Ids = Projects.filter((p) => p.id !== 'layered-wiki').map((p) => p.id)
    expect(Details.map((d) => d.id).sort()).toEqual([...Ids].sort())
  })

  it('CD 는 같은 이름의 사이트 안 페이지로 넘어간다', () => {
    for (const p of Projects) expect(p.href).toBe(`/projects/${p.id}/`)
  })

  it('도트 글씨로 쓰는 말 (머리말 · 정보 칸 · 목록 이름) 은 도트 글씨에 있는 글자로만', () => {
    for (const d of Details)
      for (const t of [d.kicker, d.listTitle, ...d.facts.map((f) => f.k)])
        for (const ch of t) expect(Glyph[ch], `${d.id} : '${t}' 의 '${ch}'`).toBeDefined()
  })

  it('바깥 링크는 https', () => {
    for (const d of Details) for (const l of d.links) expect(l.href).toMatch(/^https:\/\//)
  })
})

describe('화면 사진', () => {
  const Files = Object.keys(import.meta.glob('../assets/shots/*/*.png'))
  it('사진 설명 수와 assets/shots/<id>/ 파일 수가 같다', () => {
    for (const d of Details) {
      const N = Files.filter((f) => f.includes(`/shots/${d.id}/`)).length
      expect(N, d.id).toBe(d.shots?.length ?? 0)
    }
  })
})
