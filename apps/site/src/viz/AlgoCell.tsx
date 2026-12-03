// 알고리즘 시각화 공용 칸 : 둥근 사각형 + 숫자 (+ 현재 칸 파동)
import type { ReactNode } from 'react'
import { cellLook, CurStroke, Ease, type CellKind } from './algoTheme'

export function AlgoCell(p: {
  x: number
  y: number
  size: number
  kind: CellKind
  value: number | string
  // 파동을 그릴지 (현재 칸), 줄이면 그리지 않는다
  ring?: boolean
  // 단계 번호 : 파동을 단계마다 다시 돌린다
  k: number
  reduced: boolean
  current: string
  done: string
  // 칸 사각형의 class (viz 마다 다르다)
  className: string
  // cellCss 에 준 prefix (숫자 · 파동 class 가 된다)
  prefix: string
  fontSize?: number
  strokeWidth?: number
  // 색 · 크기 전환을 늦춘다 (ms)
  delayMs?: number
  // 숫자에 더 붙일 class · key · 투명도
  numClass?: string
  numKey?: string
  numOpacity?: number
  children?: ReactNode
}) {
  const S = cellLook(p.kind, p.current, p.done)
  const Font = p.fontSize ?? 20
  const Delay = p.delayMs ? { transitionDelay: `${p.delayMs}ms` } : {}
  return (
    <>
      {p.ring && !p.reduced && <rect key={`r${p.k}`} className={`${p.prefix}-ring`} x={p.x} y={p.y} width={p.size} height={p.size} rx={8} style={{ fill: 'none', stroke: CurStroke, strokeWidth: 2 }} />}
      <rect className={p.className} x={p.x} y={p.y} width={p.size} height={p.size} rx={8} style={{ fill: S.fill, stroke: S.stroke, strokeWidth: p.strokeWidth ?? 2, opacity: S.opacity, transform: `scale(${S.scale})`, ...Delay }} />
      <text
        key={p.numKey}
        className={p.numClass ? `${p.prefix}-num ${p.numClass}` : `${p.prefix}-num`}
        x={p.x + p.size / 2}
        y={p.y + p.size / 2 + Font / 3}
        textAnchor="middle"
        style={{ fill: S.text, fontSize: Font, fontWeight: 800, opacity: p.numOpacity ?? S.opacity, pointerEvents: 'none', ...Delay }}
      >
        {p.value}
      </text>
      {p.children}
    </>
  )
}

// 칸 사각형 (boxes 의 class) · 숫자 · 파동 공용 css, 파동이 필요 없으면 ring = false
export function cellCss(prefix: string, boxes: string[] = [`${prefix}-cell`], ring = true): string {
  const Box = boxes.map((b) => `.${b}`).join(',')
  return `
${Box}{transition:fill .5s ${Ease.color},stroke .5s ${Ease.color},opacity .5s ${Ease.color},transform .55s ${Ease.pop};transform-box:fill-box;transform-origin:center}
.${prefix}-num{transition:fill .5s ${Ease.color},opacity .5s ${Ease.color}}${
    ring
      ? `
.${prefix}-ring{animation:${prefix}-ring 1.1s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ${prefix}-ring{from{opacity:.7;transform:scale(1)}to{opacity:0;transform:scale(1.7)}}`
      : ''
  }
@media (prefers-reduced-motion:reduce){${Box},.${prefix}-num{transition:none}${ring ? `.${prefix}-ring{animation:none;opacity:0}` : ''}}
`
}
