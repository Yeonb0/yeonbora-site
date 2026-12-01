// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import TcpTeardown from '../index'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const Roots: ReturnType<typeof createRoot>[] = []
afterEach(() => {
  act(() => Roots.splice(0).forEach((r) => r.unmount()))
})

const mount = (el: React.ReactElement) => {
  const Div = document.createElement('div')
  document.body.append(Div)
  const Root = createRoot(Div)
  Roots.push(Root)
  act(() => Root.render(el))
  return Div
}

describe('TcpTeardown render', () => {
  it('half-close : five scenes, six segments, band label, then connection 종료', () => {
    const D = mount(<TcpTeardown values={toValues(Config as VizConfig)} />)
    act(() => D.querySelector<HTMLButtonElement>('button[aria-label="일시정지"]')!.click())
    const Next = () => D.querySelector<HTMLButtonElement>('button[aria-label="다음"]')!
    for (let i = 0; i < 5; i++) act(() => Next().click())
    // 새 화살촉은 뻗기 시작한 뒤에 보여서 jsdom 에서는 하나 모자랄 수 있다
    expect(D.querySelectorAll('polygon').length).toBeGreaterThanOrEqual(5)
    expect(D.querySelectorAll('line[stroke-width="2.5"]')).toHaveLength(6)
    expect(D.textContent).toContain('half-close')
    expect(D.textContent).toContain('connection 종료')
    expect(D.textContent).toContain('5 / 5')
  })

  it('basic mode : three scenes and no band', () => {
    const V = { ...toValues(Config as VizConfig), mode: '기본' }
    const D = mount(<TcpTeardown values={V} />)
    act(() => D.querySelector<HTMLButtonElement>('button[aria-label="일시정지"]')!.click())
    for (let i = 0; i < 3; i++) act(() => D.querySelector<HTMLButtonElement>('button[aria-label="다음"]')!.click())
    // 새 화살촉은 뻗기 시작한 뒤에 보여서 jsdom 에서는 하나 모자랄 수 있다
    expect(D.querySelectorAll('polygon').length).toBeGreaterThanOrEqual(2)
    expect(D.querySelectorAll('line[stroke-width="2.5"]')).toHaveLength(3)
    expect(D.textContent).not.toContain('단방향 data')
    expect(D.textContent).toContain('3 / 3')
  })
})
