// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import TcpCwnd from '../index'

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

describe('TcpCwnd render', () => {
  it('walks all 15 scenes and names all four phases (legend + strip + captions)', () => {
    const D = mount(<TcpCwnd values={toValues(Config as VizConfig)} />)
    act(() => D.querySelector<HTMLButtonElement>('button[aria-label="일시정지"]')!.click())
    const Seen = new Set<string>()
    for (let i = 0; i < 14; i++) {
      act(() => D.querySelector<HTMLButtonElement>('button[aria-label="다음"]')!.click())
      Seen.add(D.querySelector('svg')!.getAttribute('aria-label')!.split('. ')[1].split(' :')[0])
    }
    expect([...Seen].sort()).toEqual(['3 dup ACK', 'congestion avoidance', 'slow start', 'timeout'])
    expect(D.textContent).toContain('15 / 15')
    // 단계 띠 : SS CA FR TO (범례 한 번 + 띠에 한 번 이상)
    for (const Tag of ['SS', 'CA', 'FR', 'TO']) expect(D.textContent!.split(Tag).length).toBeGreaterThan(2)
    expect(D.textContent).toContain('3 dup ACK')
  })
})
