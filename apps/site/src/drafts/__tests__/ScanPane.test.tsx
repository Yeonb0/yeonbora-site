// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { ScanPane } from '../ScanPane'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const mount = (el: React.ReactElement) => {
  const Div = document.createElement('div')
  document.body.append(Div)
  act(() => createRoot(Div).render(el))
  return Div
}

const Scans = [
  { ref: 'goodnotes/a/p01.png', name: 'img/p01-aaaa.png' },
  { ref: 'raw:goodnotes/a/p02.png', name: null },
]

describe('ScanPane', () => {
  it('shows missing scan text', () => {
    const D = mount(<ScanPane scans={Scans} />)
    expect(D.querySelectorAll('img')).toHaveLength(1)
    expect(D.textContent).toContain('원본 없음 (raw:goodnotes/a/p02.png)')
  })

  it('numbers pages in order', () => {
    const D = mount(<ScanPane scans={Scans} />)
    expect([...D.querySelectorAll('.scan-page')].map((p) => p.textContent)).toEqual(['1쪽', '2쪽'])
  })

  it('opens and closes a zoom overlay on the same screen', () => {
    const D = mount(<ScanPane scans={Scans} />)
    expect(D.querySelector('.scan-zoom')).toBeNull()
    act(() => D.querySelector<HTMLElement>('.scan img')!.click())
    expect(D.querySelector('.scan-zoom img')?.getAttribute('src')).toBe('img/p01-aaaa.png')
    act(() => D.querySelector<HTMLElement>('.scan-zoom')!.click())
    expect(D.querySelector('.scan-zoom')).toBeNull()
  })

  it('says when a post has no scans', () => {
    expect(mount(<ScanPane scans={[]} />).textContent).toContain('원본 그림 없음')
  })
})
