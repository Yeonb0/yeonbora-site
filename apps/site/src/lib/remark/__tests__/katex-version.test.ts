import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const versionFrom = (from: string) => (require(require.resolve('katex/package.json', { paths: [from] })) as { version: string }).version

describe('katex', () => {
  // 사이트 · 작업대는 katex/dist/katex.min.css 를 쓰고 HTML 은 rehype-katex 가 만든다 : 버전이 다르면 클래스 이름이 달라 수식이 깨진다
  it('css comes from the same katex version rehype-katex renders with', () => {
    const Site = versionFrom(process.cwd())
    const Renderer = versionFrom(require.resolve('rehype-katex'))
    expect(Site).toBe(Renderer)
  })
})
