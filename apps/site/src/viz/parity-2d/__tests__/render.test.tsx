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

const mount = (over: Record<string, unknown> = {}) => {
  const Div = document.createElement('div')
  const Root = createRoot(Div)
  Roots.push(Root)
  act(() => Root.render(createElement(Comp, { values: { ...toValues(Config as never), ...over } as never })))
  const btn = (label: string) => [...Div.querySelectorAll('button')].find((b) => b.textContent === label)!
  const cell = (r: number, c: number) => Div.querySelector<SVGGElement>(`g[aria-label^="${r} 행 ${c} 열 "]`)!
  return { Div, btn, cell }
}

describe('parity-2d render', () => {
  it('draws 5 × 8 cells', () => {
    const { Div } = mount()
    expect(Div.querySelectorAll('g[role="button"]')).toHaveLength(40)
    expect(Div.innerHTML).not.toContain('NaN')
  })
  it('1-bit : located and fixable', () => {
    const { Div, btn } = mount()
    act(() => btn('1-bit').click())
    expect(Div.textContent).toContain('1-bit 오류')
    act(() => btn('교정').click())
    expect(Div.textContent).toContain('bit 를 눌러 뒤집어 보세요')
  })
  it('4-bit rectangle : not detected', () => {
    const { Div, btn } = mount()
    act(() => btn('4-bit 사각형').click())
    expect(Div.textContent).toContain('오류를 못 찾음')
  })
  it('tapping a cell flips it and shows detection', () => {
    const { Div, cell } = mount()
    act(() => cell(1, 1).dispatchEvent(new MouseEvent('click', { bubbles: true })))
    act(() => cell(1, 2).dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(Div.textContent).toContain('오류 검출')
  })
  it('bad data renders an empty box', () => {
    expect(mount({ data: '10' }).Div.querySelector('svg')).toBeNull()
  })
})
