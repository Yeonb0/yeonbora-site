// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Solved } from '../solved'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const loader = vi.fn()
vi.mock('../../../viz/mount', async (orig) => ({
  ...(await orig<typeof import('../../../viz/mount')>()),
  siteLoader: (id: string) => loader(id),
}))

const { AlgoDetail } = await import('../detail/AlgoDetail')

const Row: Solved = { id: 'boj-10828', num: 10828, name: '스택', tier: 'Bronze', date: '2026.01.18' }

const mount = async () => {
  const Div = document.createElement('div')
  document.body.append(Div)
  await act(async () => createRoot(Div).render(<AlgoDetail rows={[Row]} vizId="algo-x" />))
  await act(async () => {})
  return Div
}

describe('AlgoDetail 시각화 실패', () => {
  beforeEach(() => {
    loader.mockReset()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  it('로더가 undefined 면 준비 중 칸', async () => {
    loader.mockReturnValue(undefined)
    const D = await mount()
    expect(D.textContent).toContain('시각화 준비 중')
    expect(D.querySelector('[data-viz]')).toBeNull()
  })
  it('import 가 실패하면 준비 중 칸', async () => {
    loader.mockReturnValue(Promise.reject(new Error('fail')))
    const D = await mount()
    expect(D.textContent).toContain('시각화 준비 중')
    expect(D.querySelector('[data-viz]')).toBeNull()
  })
})
