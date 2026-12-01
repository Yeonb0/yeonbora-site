// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { toValues, type VizConfig } from '../../types'
import Config from '../config.json'
import TcpSeqNumber from '../index'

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

describe('TcpSeqNumber render', () => {
  it('default : segment 3 is lost, the hole 1200 ~ 1299 shows when segment 4 arrives', () => {
    const D = mount(<TcpSeqNumber values={toValues(Config as VizConfig)} />)
    act(() => D.querySelector<HTMLButtonElement>('button[aria-label="일시정지"]')!.click())
    for (let i = 0; i < 3; i++) act(() => D.querySelector<HTMLButtonElement>('button[aria-label="다음"]')!.click())
    expect(D.textContent).toContain('빠진 byte 1200 ~ 1299')
    expect(D.textContent).toContain('4 / 4')
  })
})
