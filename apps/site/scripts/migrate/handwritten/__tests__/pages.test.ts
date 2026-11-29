import { describe, expect, it } from 'vitest'
import { pageRenames } from '../pages'

describe('pageRenames', () => {
  it('renames pdftoppm output to two-digit page names in page order', () => {
    expect(pageRenames(['tmp-10.png', 'tmp-02.png', 'tmp-01.png', 'other.png'])).toEqual([
      ['tmp-01.png', 'p01.png'],
      ['tmp-02.png', 'p02.png'],
      ['tmp-10.png', 'p10.png'],
    ])
  })

  it('widens names past 99 pages', () => {
    const Files = Array.from({ length: 120 }, (_, i) => `tmp-${String(i + 1).padStart(3, '0')}.png`)
    expect(pageRenames(Files).at(-1)).toEqual(['tmp-120.png', 'p120.png'])
    expect(pageRenames(Files)[0]).toEqual(['tmp-001.png', 'p001.png'])
  })
})
