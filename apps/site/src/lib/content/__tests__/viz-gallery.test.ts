import { describe, expect, it } from 'vitest'
import { buildGallery, vizBlocks } from '../viz-gallery'

const Body = (id: string, caption?: string) => `앞 문단\n\n\`\`\`viz ${id}\n${caption ? `caption: ${JSON.stringify(caption)}\n` : ''}\`\`\`\n\n뒤 문단\n`

describe('vizBlocks', () => {
  it('reads ids and captions in order, skips bad ids', () => {
    expect(vizBlocks(Body('gbn-window', '창이 밀린다 : 단계별') + Body('Bad_Id') + Body('line-coding'))).toEqual([
      { id: 'gbn-window', caption: '창이 밀린다 : 단계별' },
      { id: 'line-coding', caption: '' },
    ])
  })
})

describe('buildGallery', () => {
  const Entries = [
    { href: '/wiki/go-back-n', title: 'Go-Back-N', topic: 'network', body: Body('gbn-window', '창') },
    { href: '/posts/net-dll', title: '[Network] Data Link', topic: 'network', body: Body('gbn-window') + Body('line-coding', '파형') },
    { href: '/posts/la-4', title: '[선형대수] 정사영', topic: 'linear-algebra', body: Body('orthogonal-projection', '사영') },
    { href: '/posts/misc', title: '기타 글', topic: 'cooking', body: Body('pending-one') + Body('odd-one', 'x') },
  ]

  it('groups approved viz by tech blog folder, in folder order, with every post that uses it', () => {
    const G = buildGallery(Entries, new Set(['gbn-window', 'line-coding', 'orthogonal-projection', 'odd-one']))
    expect(G.map((g) => [g.id, g.name, g.items.map((i) => i.id)])).toEqual([
      ['math', 'Math', ['orthogonal-projection']],
      ['network', 'Network', ['gbn-window', 'line-coding']],
      ['etc', '기타', ['odd-one']],
    ])
    const Gbn = G[1].items[0]
    expect(Gbn.caption).toBe('창')
    expect(Gbn.uses).toEqual([
      { href: '/wiki/go-back-n', title: 'Go-Back-N' },
      { href: '/posts/net-dll', title: '[Network] Data Link' },
    ])
  })

  it('without topic, falls back to the book (course / series) of a folder', () => {
    const G = buildGallery([{ href: '/posts/la-6', title: '[선형대수] 행렬식', book: '선형대수학', body: Body('det-area') }], new Set(['det-area']))
    expect(G.map((g) => g.id)).toEqual(['math'])
  })

  it('leaves out viz that are not approved', () => {
    expect(buildGallery(Entries, new Set()).length).toBe(0)
  })
})
