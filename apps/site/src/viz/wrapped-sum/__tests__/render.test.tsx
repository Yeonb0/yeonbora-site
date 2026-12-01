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
  // 끝 장면까지 다음 버튼을 누른다
  const toEnd = () => {
    for (let i = 0; i < 60; i++) {
      const B = Div.querySelector<HTMLButtonElement>('button[aria-label="다음"]')
      if (!B || B.disabled) break
      act(() => B.click())
    }
  }
  return { Div, toEnd }
}

describe('wrapped-sum render', () => {
  it('36 : ends with the 1001 complement', () => {
    const { Div, toEnd } = mount()
    toEnd()
    expect(Div.textContent).toContain("1's complement → 1001")
    expect(Div.innerHTML).not.toContain('NaN')
  })
  it('63 : wraps twice', () => {
    const { Div, toEnd } = mount({ value: 63, complement: false })
    toEnd()
    expect(Div.textContent).toContain('wrapped sum = 3')
  })
  it('value within the width : nothing to wrap', () => {
    const { Div, toEnd } = mount({ value: 9 })
    toEnd()
    expect(Div.innerHTML).not.toContain('NaN')
    expect(Div.textContent).toContain("1's complement → 0110")
  })
})
