// 매체 접근 제어 (medium-access-control) 글 그림의 공용 조각 : 아래 · 위 첨자가 섞인 SVG 글자, 화살표
// "T_{fr}" 은 아래 첨자, "2^{K}" 는 위 첨자, 줄바꿈은 \n. 색은 Role CSS 변수 (--fig-*) 를 inline style 로
import type { CSSProperties } from 'react'

type Seg = { t: string; kind: 'n' | 'sub' | 'sup' }

const parse = (s: string): Seg[] => {
  const Out: Seg[] = []
  const Re = /([_^])\{([^}]*)\}/g
  let Last = 0
  for (const M of s.matchAll(Re)) {
    if (M.index! > Last) Out.push({ t: s.slice(Last, M.index), kind: 'n' })
    Out.push({ t: M[2], kind: M[1] === '_' ? 'sub' : 'sup' })
    Last = M.index! + M[0].length
  }
  if (Last < s.length) Out.push({ t: s.slice(Last), kind: 'n' })
  return Out
}

// 여러 줄 · 첨자 글자. fill 은 CSS 변수 이름 (fg · on-point · navy-text …)
export function Rich({ x, y, t, size = 15, fill = 'fg', anchor = 'middle', halo = false, weight }: { x: number; y: number; t: string; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; halo?: boolean; weight?: number }) {
  const Style: CSSProperties = { fill: `var(--fig-${fill})` }
  if (halo) Object.assign(Style, { stroke: 'var(--fig-bg)', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' })
  const Lines = t.split('\n')
  const Top = y - ((Lines.length - 1) * (size + 3)) / 2
  return (
    <text x={x} y={Top} textAnchor={anchor} fontSize={size} fontWeight={weight} style={Style}>
      {Lines.map((l, i) => {
        let Shift = 0
        return parse(l).map((s, j) => {
          const Want = s.kind === 'sub' ? size * 0.3 : s.kind === 'sup' ? -size * 0.4 : 0
          const Dy = Want - Shift
          Shift = Want
          const First = j === 0
          return (
            <tspan key={`${i}-${j}`} x={First ? x : undefined} dy={First ? (i === 0 ? 0 : size + 3) + Dy : Dy} fontSize={s.kind === 'n' ? undefined : size * 0.72}>
              {s.t}
            </tspan>
          )
        })
      })}
    </text>
  )
}

// 화살표 : (x0, y0) → (x1, y1), 끝에 채운 화살촉
export function Arrow({ x0, y0, x1, y1, color = 'fg', width = 1.8, head = 8 }: { x0: number; y0: number; x1: number; y1: number; color?: string; width?: number; head?: number }) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1
  const [ux, uy] = [(x1 - x0) / L, (y1 - y0) / L]
  const [bx, by] = [x1 - ux * head, y1 - uy * head]
  const [nx, ny] = [-uy * head * 0.45, ux * head * 0.45]
  const C = `var(--fig-${color})`
  return (
    <g>
      <line x1={x0} y1={y0} x2={bx} y2={by} style={{ stroke: C, strokeWidth: width }} />
      <path d={`M${bx + nx} ${by + ny}L${x1} ${y1}L${bx - nx} ${by - ny}z`} style={{ fill: C }} />
    </g>
  )
}

// 꺾인 선 화살표 : 점들을 잇고 마지막 점에 화살촉
export function Elbow({ pts, color = 'fg', width = 1.8 }: { pts: [number, number][]; color?: string; width?: number }) {
  const Head = pts.slice(-2) as [[number, number], [number, number]]
  return (
    <g>
      <polyline points={pts.slice(0, -1).concat([Head[1]]).map((p) => p.join(',')).join(' ')} fill="none" style={{ stroke: `var(--fig-${color})`, strokeWidth: width, strokeLinejoin: 'round' }} />
      <Arrow x0={Head[0][0]} y0={Head[0][1]} x1={Head[1][0]} y1={Head[1][1]} color={color} width={0} />
    </g>
  )
}
