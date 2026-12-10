// 글 페이지의 아이콘 규칙 (.bora-post svg : 1em) 이 시각화를 찌그러뜨리지 않게 막는 검사
// 시각화 SVG 는 크기를 inline style 로 직접 정해야 한다 (docs/content-rules.md "시각화 · 그림")
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const VizDir = join(__dirname, '..')
const Files = [
  ...readdirSync(VizDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== '__tests__' && existsSync(join(VizDir, d.name, 'index.tsx')))
    .map((d) => join(VizDir, d.name, 'index.tsx')),
  // 시각화 문법 공용 컴포넌트
  ...readdirSync(join(VizDir, 'grammar'))
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => join(VizDir, 'grammar', f)),
  join(VizDir, 'StepControls.tsx'),
  join(VizDir, 'AlgoPanel.tsx'),
]

// <svg ...> 여는 태그만 뽑는다 (속성 안의 > 는 => 뿐이라 { } 짝을 세며 끝을 찾는다)
function svgTags(src: string): string[] {
  const Out: string[] = []
  let i = src.indexOf('<svg')
  while (i >= 0) {
    let Depth = 0
    let j = i
    for (; j < src.length; j++) {
      const c = src[j]
      if (c === '{') Depth++
      else if (c === '}') Depth--
      else if (c === '>' && Depth === 0) break
    }
    Out.push(src.slice(i, j + 1))
    i = src.indexOf('<svg', j)
  }
  return Out
}

describe('viz svg size', () => {
  it.each(Files.map((f) => [f.slice(VizDir.length + 1), f]))('%s : svg 마다 style 에 height 가 있다', (_name, file) => {
    const Src = readFileSync(file, 'utf8')
    const Tags = svgTags(Src)
    // SVG 없이 HTML 로만 그리는 시각화 (pivot-formula 등) 는 검사할 것이 없다
    if (!Src.includes('<svg')) return
    expect(Tags.length).toBeGreaterThan(0)
    for (const t of Tags) expect(t, t).toMatch(/style=\{\{[^]*\bheight\s*:/)
  })

  it('article.css 가 시각화 svg 의 fill · stroke 를 되돌린다', () => {
    const Css = readFileSync(join(VizDir, '../components/content/article.css'), 'utf8')
    expect(Css).toMatch(/\.viz-mount svg\s*\{[^}]*fill:\s*initial[^}]*stroke:\s*initial/)
  })
})
