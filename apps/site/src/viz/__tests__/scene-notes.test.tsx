import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SceneNotes } from '../SceneNote'

describe('장면 설명 목록', () => {
  it('지난 · 다음 설명도 남기고, 지금 장면 줄만 aria-current 로 표시한다', () => {
    const Html = renderToStaticMarkup(<SceneNotes k={1} notes={['첫째', '둘째', '셋째']} />)
    expect(Html.match(/<li/g)).toHaveLength(3)
    for (const N of ['첫째', '둘째', '셋째']) expect(Html).toContain(N)
    expect(Html.match(/aria-current="step"/g)).toHaveLength(1)
    expect(Html).toMatch(/aria-current="step"[^>]*>둘째/)
  })
  it('설명이 하나도 없으면 그리지 않는다', () => {
    expect(renderToStaticMarkup(<SceneNotes k={0} notes={[undefined, undefined]} />)).toBe('')
  })
})
