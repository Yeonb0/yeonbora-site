import { describe, expect, it } from 'vitest'
import { paperSeries, shortTitle, type PaperEntry } from '../paper'

const at = (d: string) => new Date(d)
const Entries: PaperEntry[] = [
  { id: 'hume', title: '[서양철학사] 흄 : 인과의 회의', series: '서양철학사', step: undefined, date: at('2023-06-12') },
  { id: 'locke', title: '[서양철학사] 로크 : 백지', series: '서양철학사', step: undefined, date: at('2023-05-29') },
  { id: 'berkeley', title: '[서양철학사] 버클리 : 존재는 지각되는 것이다', series: '서양철학사', step: undefined, date: at('2023-06-05') },
  { id: 'logic', title: '[논리학개론] 논증', series: '논리학개론', step: 1, date: at('2022-03-02') },
  { id: 'loose', title: '혼자 쓴 글', series: undefined, step: undefined, date: at('2024-01-01') },
]

describe('shortTitle', () => {
  it('말머리와 콜론 뒤를 뗀다', () => {
    expect(shortTitle('[서양철학사] 버클리 : 존재는 지각되는 것이다')).toBe('버클리')
  })

  it('콜론이 없으면 말머리만 뗀다', () => {
    expect(shortTitle('[논리학개론] 03_ 연역')).toBe('연역')
  })
})

describe('paperSeries', () => {
  it('같은 시리즈를 step (없으면 날짜) 순서로 놓고 이전 / 다음을 잇는다', () => {
    const S = paperSeries(Entries, 'berkeley')!
    expect(S.name).toBe('서양철학사')
    expect(S.items.map((i) => i.label)).toEqual(['로크', '버클리', '흄'])
    expect(S.items[1].href).toBeUndefined()
    expect(S.index).toBe(1)
    expect(S.total).toBe(3)
    expect(S.prev).toEqual({ href: '/posts/locke/', label: '로크' })
    expect(S.next).toEqual({ href: '/posts/hume/', label: '흄' })
  })

  it('처음 · 끝 글은 한쪽이 비어 있다', () => {
    expect(paperSeries(Entries, 'locke')!.prev).toBeUndefined()
    expect(paperSeries(Entries, 'hume')!.next).toBeUndefined()
  })

  it('시리즈가 없는 글은 undefined', () => {
    expect(paperSeries(Entries, 'loose')).toBeUndefined()
  })
})
