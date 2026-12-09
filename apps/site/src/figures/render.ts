// 다시 그린 그림 (figure) 을 빌드 때 HTML 로 : 클라이언트 JS 없이 정적으로 나온다
// 규칙은 docs/content-rules.md "그림 다시 그리기"
import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Role } from '../viz/palette'
import type { Review } from '../viz/types'

export interface LoadedFigure {
  Component: ComponentType
  css: string
  review: Review
}

export const FigureIdRe = /^[a-z0-9-]+$/

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

// 팔레트 Role 을 CSS 변수로 (--fig-bg · --fig-fg · --fig-primary · --fig-point · --fig-on-point · --fig-navy-text …)
export const roleVars = (): string =>
  Object.entries(Role)
    .map(([k, v]) => `--fig-${kebab(k)}:${v}`)
    .join(';')

// style.css 는 </style> 를 끊지 않게만 막는다 (저장소 파일이라 그대로 믿는다)
const safeCss = (css: string) => css.replace(/<\/style/gi, '<\\/style')

export function renderFigure(id: string, F: Pick<LoadedFigure, 'Component' | 'css'>, label: string, caption: string): string {
  const Body = renderToStaticMarkup(createElement(F.Component))
  const Caption = caption ? `<figcaption>${escape(caption)}</figcaption>` : ''
  const Label = label ? ` aria-label="${escape(label)}"` : ''
  // container-type 을 figure 에 직접 : style.css 의 @container 가 어느 쪽 (사이트 · 작업대) 에서나 글 폭을 본다
  return `<figure class="fig" data-figure="${id}" style="container-type:inline-size;${roleVars()}"><style>${safeCss(F.css)}</style><div class="fig-body" role="img"${Label}>${Body}</div>${Caption}</figure>`
}
