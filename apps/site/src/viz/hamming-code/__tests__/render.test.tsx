// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { toValues } from '../../types'
import Config from '../config.json'
import Comp from '../index'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const Roots: ReturnType<typeof createRoot>[] = []
// 시간 장치가 테스트 뒤에 돌지 않게 매번 내린다
afterEach(() => act(() => Roots.splice(0).forEach((r) => r.unmount())))

const mount = () => {
  const Div = document.createElement('div')
  const Root = createRoot(Div)
  Roots.push(Root)
  act(() => Root.render(createElement(Comp, { values: toValues(Config as never) })))
  const cell = (label: string) => Div.querySelector<SVGGElement>(`g[role="button"][aria-label^="${label} "]`)!
  const btn = (label: string) => [...Div.querySelectorAll('button')].find((b) => b.textContent === label)!
  return { Div, cell, btn }
}

describe('hamming-code render', () => {
  it('shows the (7, 4) word for 1011', () => {
    const { Div } = mount()
    expect(Div.innerHTML).not.toContain('NaN')
    expect(Div.querySelector('svg')!.getAttribute('aria-label')).toContain('0110011')
  })
  it('tapping a check bit shows the XOR of the positions it covers', () => {
    const { Div, cell } = mount()
    act(() => cell('C1').dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(Div.textContent).toContain('C1 = D3 ⊕ D5 ⊕ D7 = 1 ⊕ 0 ⊕ 1')
    expect(Div.textContent).toContain('1 이 2 개 (짝수) → 0')
  })
  it('error mode : flipping position 5 gives syndrome 101 = 5, fix restores', () => {
    const { Div, cell, btn } = mount()
    act(() => btn('오류 찾기').click())
    act(() => cell('D5').dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(Div.textContent).toContain('syndrome 101 = 5')
    expect(Div.textContent).toContain('5 번 bit 오류')
    act(() => btn('교정').click())
    expect(Div.textContent).toContain('syndrome 000 = 0')
  })
  it('error mode : two flips are detected but not corrected', () => {
    const { Div, cell, btn } = mount()
    act(() => btn('오류 찾기').click())
    act(() => cell('D5').dispatchEvent(new MouseEvent('click', { bubbles: true })))
    act(() => cell('D6').dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(Div.textContent).toContain('교정은 1-bit 만 가능')
  })
})
