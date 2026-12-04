import { describe, expect, it } from 'vitest'
import { Books, Cases, Layout, ShelfIds, Tabs, allItems, booksOf, itemSearch, parseItem, tabOf, viewX } from '../data'

describe('도서관 데이터', () => {
  it('그림이 있는 칸은 모두 도서관 어딘가에 한 번씩 놓인다', () => {
    const Placed = Cases.flat().filter((id) => !id.startsWith('plain'))
    expect([...Placed].sort()).toEqual([...ShelfIds].sort())
  })

  it('책장은 모두 5칸이다', () => {
    for (const rows of Cases) expect(rows).toHaveLength(5)
  })

  it('목록의 모든 항목은 있는 칸을 가리킨다', () => {
    for (const it of allItems()) expect(ShelfIds, it.key).toContain(it.shelf)
  })

  it('항목 key 는 겹치지 않는다', () => {
    const Keys = allItems().map((i) => i.key)
    expect(new Set(Keys).size).toBe(Keys.length)
  })

  it('책 id 는 겹치지 않고, 학자가 있는 책은 목록에 그 학자가 있다', () => {
    expect(new Set(Books.map((b) => b.id)).size).toBe(Books.length)
    const Thinkers = new Set(allItems().flatMap((i) => (i.thinker ? [i.thinker] : [])))
    for (const b of Books.filter((b) => b.thinker)) expect(Thinkers, b.id).toContain(b.thinker)
  })

  it('유가 (철학) 와 유교 (종교) 는 같은 칸이다', () => {
    const Find = (k: string) => allItems().find((i) => i.key === k)!
    expect(Find('ru').shelf).toBe(Find('confucianism').shelf)
  })
})

describe('보는 자리 (viewX)', () => {
  const Find = (k: string) => allItems().find((i) => i.key === k)!
  const Center = (x: number) => x + Layout.view[2] / 2

  it('갈래는 칸 가운데를 본다', () => {
    expect(Center(viewX(Find('ru')))).toBe(768)
  })

  it('학자는 그 학자의 책이 가운데 온다', () => {
    const Zhu = booksOf(Find('zhuxi'))
    expect(Zhu.map((b) => b.id)).toEqual(['yulei'])
    expect(Center(viewX(Find('zhuxi')))).toBeCloseTo(Zhu[0].slot[0] + Zhu[0].slot[2] / 2)
  })

  it('책이 없는 학자는 칸 가운데, 칸 밖으로는 나가지 않는다', () => {
    // 지금은 모든 학자에게 책이 있어 가짜 학자로 본다
    expect(Center(viewX({ key: 'nobody', label: '', shelf: 'zh', thinker: 'nobody' }))).toBe(768)
    for (const it of allItems()) {
      const X = viewX(it)
      expect(X).toBeGreaterThanOrEqual(0)
      expect(X + Layout.view[2]).toBeLessThanOrEqual(1536)
    }
  })

  it('탭은 철학 · 종교 · 언어', () => {
    expect(Tabs.map((t) => t.name)).toEqual(['철학', '종교', '언어'])
  })
})

describe('서양 철학 책장', () => {
  const Find = (k: string) => allItems().find((i) => i.key === k)!

  it('같은 칸의 책은 자리가 겹치지 않는다', () => {
    for (const id of ShelfIds) {
      const Xs = Books.filter((b) => b.shelf === id).map((b) => b.slot[0])
      expect(new Set(Xs).size, id).toBe(Xs.length)
    }
  })

  it('철학사 칸은 서양 철학 책장 5번째 칸이고 서양 개론 노트가 꽂혀 있다', () => {
    expect(Cases[1][4]).toBe('history')
    const Notes = Books.filter((b) => b.shelf === 'history')
    expect(Notes.map((b) => [b.id, b.spread])).toEqual([
      ['west-ancient-history', 'note'],
      ['west-history', 'note'],
    ])
    expect(Find('history').label).toBe('철학사')
  })

  it('근대 학자는 모두 자기 책이 있고, 그 책이 보는 자리 안에 들어온다', () => {
    for (const it of Find('modern').subs!) {
      const Mine = booksOf(it)
      expect(Mine.length, it.key).toBeGreaterThan(0)
      const X = viewX(it)
      for (const b of Mine) {
        expect(b.slot[0]).toBeGreaterThanOrEqual(X)
        expect(b.slot[0] + b.slot[2]).toBeLessThanOrEqual(X + Layout.view[2])
      }
    }
  })

  it('근대 칸 전체가 한 화면 폭 안에 들어온다', () => {
    const Xs = Books.filter((b) => b.shelf === 'modern').flatMap((b) => [b.slot[0], b.slot[0] + b.slot[2]])
    expect(Math.max(...Xs) - Math.min(...Xs)).toBeLessThanOrEqual(Layout.view[2])
  })
})

describe('도서관 주소 (?item=)', () => {
  it('항목 key 를 왕복하고, 없는 key 는 무시한다', () => {
    expect(parseItem(itemSearch('buddhism'))?.shelf).toBe('buddhist')
    expect(parseItem(itemSearch('hume'))?.thinker).toBe('hume')
    expect(parseItem('?item=nope')).toBeNull()
    expect(parseItem('')).toBeNull()
  })

  it('항목이 있는 탭을 찾는다 (학자는 갈래의 탭)', () => {
    expect(Tabs[tabOf('buddhism')].name).toBe('종교')
    expect(Tabs[tabOf('hume')].name).toBe('철학')
    expect(Tabs[tabOf('french')].name).toBe('언어')
  })
})

describe('동양 철학 책장 · 서양 고대', () => {
  const Find = (k: string) => allItems().find((i) => i.key === k)!

  it('동양철학개론 노트는 제자백가 칸에 꽂혀 있다', () => {
    expect(Books.filter((b) => b.shelf === 'baijia').map((b) => [b.id, b.spread])).toEqual([['east-intro', 'note']])
  })

  it('모든 학자에게 책이 있고, 그 책이 보는 자리 안에 들어온다', () => {
    for (const it of allItems().filter((i) => i.thinker)) {
      const Mine = booksOf(it)
      expect(Mine.length, it.key).toBeGreaterThan(0)
      const X = viewX(it)
      for (const b of Mine) {
        expect(b.slot[0], it.key).toBeGreaterThanOrEqual(X)
        expect(b.slot[0] + b.slot[2], it.key).toBeLessThanOrEqual(X + Layout.view[2])
      }
    }
  })

  it('유가 · 도가 · 불가 학자 항목', () => {
    expect(Find('ru').subs!.map((i) => i.key)).toEqual(['confucius', 'mencius', 'zhuxi'])
    expect(Find('dao').subs!.map((i) => i.key)).toEqual(['zhuangzi'])
    expect(Find('fo').subs!.map((i) => i.key)).toEqual(['wonhyo', 'jinul'])
  })
})

describe('현대 서가', () => {
  const Find = (k: string) => allItems().find((i) => i.key === k)!
  const Mine = Books.filter((b) => b.shelf === 'contemporary')

  it('서양현대철학사 책 27권이 사상가 하나에 한 권씩 꽂혀 있다', () => {
    expect(Mine).toHaveLength(27)
    expect(new Set(Mine.map((b) => b.thinker)).size).toBe(27)
    expect(Find('contemporary').subs!.map((i) => i.key)).toEqual(Mine.sort((a, b) => a.slot[0] - b.slot[0]).map((b) => b.thinker))
  })

  it('하이데거는 그대로 존재와 시간, 호르크하이머 · 아도르노는 계몽의 변증법 한 권', () => {
    expect(booksOf(Find('heidegger')).map((b) => b.id)).toEqual(['seinzeit'])
    expect(booksOf(Find('horkheimer-adorno')).map((b) => b.id)).toEqual(['dialektik-aufklaerung'])
  })
})
