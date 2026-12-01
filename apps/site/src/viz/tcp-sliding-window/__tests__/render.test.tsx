// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import TcpSlidingWindow from '../index'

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

const btn = (D: HTMLElement, text: string) => [...D.querySelectorAll('button')].find((b) => b.textContent?.startsWith(text)) as HTMLButtonElement

describe('TcpSlidingWindow render', () => {
  it('buttons move the pointers and the order always holds', () => {
    const D = mount(<TcpSlidingWindow values={toValues(Config as VizConfig)} />)
    expect(D.textContent).toContain('2 ≤ 5 ≤ 9')
    act(() => btn(D, 'ACK').click())
    expect(D.textContent).toContain('4 ≤ 5 ≤ 9')
    act(() => btn(D, 'ACK').click())
    expect(D.textContent).toContain('5 ≤ 5 ≤ 9')
    // Acked 가 Sent 에 닿으면 ACK 버튼은 막힌다
    expect(btn(D, 'ACK').disabled).toBe(true)
    act(() => btn(D, '보내기').click())
    expect(D.textContent).toContain('5 ≤ 7 ≤ 9')
    act(() => btn(D, '쓰기').click())
    expect(D.textContent).toContain('5 ≤ 7 ≤ 11')
    act(() => btn(D, '처음으로').click())
    expect(D.textContent).toContain('2 ≤ 5 ≤ 9')
  })
})
