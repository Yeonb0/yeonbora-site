// 저장소의 figure 를 읽는다 : 컴포넌트는 registry, 모양 (style.css) · 검토 상태 (review.json) 는 파일에서
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { Review } from '../viz/types'
import { Figures } from './registry'
import type { LoadedFigure } from './render'

export function loadFigure(figuresDir: string, id: string): LoadedFigure | undefined {
  const Component = Figures[id]
  const ReviewPath = join(figuresDir, id, 'review.json')
  if (!Component || !existsSync(ReviewPath)) return undefined
  const CssPath = join(figuresDir, id, 'style.css')
  return {
    Component,
    css: existsSync(CssPath) ? readFileSync(CssPath, 'utf8') : '',
    review: JSON.parse(readFileSync(ReviewPath, 'utf8')) as Review,
  }
}

// figure 폴더 (review.json 이 있는 것) 목록
export const figureIds = (figuresDir: string): string[] =>
  existsSync(figuresDir) ? readdirSync(figuresDir, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(figuresDir, d.name, 'review.json'))).map((d) => d.name).sort() : []

// figure 파일 전체의 해시 : astro.config 가 플러그인 옵션에 넣는다
// content 캐시는 글이 바뀔 때만 다시 그리므로, 그림 · 검토 상태가 바뀌면 config 가 달라져 캐시를 비우게 한다
export function figuresDigest(figuresDir: string): string {
  const H = createHash('sha256')
  // 틀 (render.ts · registry.ts …) 이 바뀌어도 모든 그림을 다시 그린다
  for (const F of readdirSync(figuresDir).sort()) if (/\.tsx?$/.test(F)) H.update(`${F}:`).update(readFileSync(join(figuresDir, F)))
  for (const id of figureIds(figuresDir)) {
    for (const F of readdirSync(join(figuresDir, id)).sort()) {
      const P = join(figuresDir, id, F)
      if (!statSync(P).isFile()) continue
      H.update(`${id}/${F}:`).update(readFileSync(P))
    }
  }
  return H.digest('hex').slice(0, 12)
}
