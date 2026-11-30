// 직선 l = span{a} 위로의 정사영 : b 를 끌면 p = (a · b / a · a) a 와 b − p 가 따라 움직인다
// v 를 함께 끌면 ‖b − v‖ ≥ ‖b − p‖ 를 비교할 수 있다
import { useState } from 'react'
import { dragHandlers } from '../drag'
import { HtmlLabel, SvgLabel } from '../label'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { dot, fmt, fmtVec, norm, project, scale, sub, type Vec } from '../vec'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const View = 320
const Half = 5
const U = View / (Half * 2)
const toX = (x: number) => View / 2 + x * U
const toY = (y: number) => View / 2 - y * U
const fromX = (sx: number) => (sx - View / 2) / U
const fromY = (sy: number) => (View / 2 - sy) / U
const clamp = (x: number) => Math.max(-Half + 0.3, Math.min(Half - 0.3, x))

type Labels = { a: string; b: string; p: string; err: string; v: string; line: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { a: L.a ?? 'a', b: L.b ?? 'b', p: L.p ?? 'p', err: L.err ?? 'b − p', v: L.v ?? 'v', line: L.line ?? 'l = span{a}' }
}

function Arrow({ from, to, color, width = 2, dash }: { from: Vec; to: Vec; color: string; width?: number; dash?: string }) {
  const [x1, y1, x2, y2] = [toX(from[0]), toY(from[1]), toX(to[0]), toY(to[1])]
  const Len = Math.hypot(x2 - x1, y2 - y1)
  if (Len < 1) return null
  const [ux, uy] = [(x2 - x1) / Len, (y2 - y1) / Len]
  const Head = Math.min(9, Len / 2)
  const P = `${x2},${y2} ${x2 - ux * Head - uy * Head * 0.5},${y2 - uy * Head + ux * Head * 0.5} ${x2 - ux * Head + uy * Head * 0.5},${y2 - uy * Head - ux * Head * 0.5}`
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - ux * Head * 0.8} y2={y2 - uy * Head * 0.8} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon points={P} fill={color} />
    </g>
  )
}

export default function OrthogonalProjection({ values }: VizProps) {
  const Deg = Number(values.angle ?? 30)
  const ShowV = values.showV !== false
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 420
  const Lab = readLabels(values.labels)

  const A: Vec = [2 * Math.cos((Deg * Math.PI) / 180), 2 * Math.sin((Deg * Math.PI) / 180)]
  const [B, setB] = useState<Vec>([1, 3.5])
  const [T, setT] = useState(-1.2)

  const P = project(B, A)
  const Unit = scale(A, 1 / norm(A))
  const V = scale(Unit, T)
  const Err = sub(B, P)
  // 직각 표시 : p 에서 l 방향과 b − p 방향으로 조금씩
  const En = norm(Err)
  const Corner = En > 0.2 ? [P, [P[0] - Unit[0] * 0.3, P[1] - Unit[1] * 0.3], [P[0] - Unit[0] * 0.3 + (Err[0] / En) * 0.3, P[1] - Unit[1] * 0.3 + (Err[1] / En) * 0.3], [P[0] + (Err[0] / En) * 0.3, P[1] + (Err[1] / En) * 0.3]] : null

  const BDrag = dragHandlers((sx, sy) => setB([clamp(fromX(sx)), clamp(fromY(sy))]))
  const VDrag = dragHandlers((sx, sy) => setT(Math.max(-Half, Math.min(Half, dot([fromX(sx), fromY(sy)], Unit)))))

  const Far = scale(Unit, Half * 1.5)
  const Row = (k: string, v: string, color: string) => (
    <div style={{ display: 'flex', gap: 8 }}>
      <span style={{ color, minWidth: 64 }}><HtmlLabel text={k} /></span>
      <span style={{ color: Fg, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
    </div>
  )

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box' }}>
      <svg viewBox={`0 0 ${View} ${View}`} role="img" aria-label={`${Lab.p} = ${fmtVec(P)}`} style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'none' }}>
        <line x1={0} y1={toY(0)} x2={View} y2={toY(0)} stroke={Line} />
        <line x1={toX(0)} y1={0} x2={toX(0)} y2={View} stroke={Line} />
        <line x1={toX(-Far[0])} y1={toY(-Far[1])} x2={toX(Far[0])} y2={toY(Far[1])} stroke={Dim} strokeDasharray="5 4" />
        <text x={toX(-Unit[0] * 3.6)} y={toY(-Unit[1] * 3.6) + 18} fill={Dim} fontSize={12} textAnchor="middle">
          <SvgLabel text={Lab.line} />
        </text>

        {Corner && <polyline points={Corner.slice(1).map((c) => `${toX(c[0])},${toY(c[1])}`).join(' ')} fill="none" stroke={Dim} />}
        {ShowV && <line x1={toX(B[0])} y1={toY(B[1])} x2={toX(V[0])} y2={toY(V[1])} stroke={Primary} strokeDasharray="2 4" strokeWidth={1.5} />}
        <Arrow from={[0, 0]} to={A} color={Primary} width={3} />
        <Arrow from={[0, 0]} to={B} color={Fg} />
        <Arrow from={P} to={B} color={NavyPoint} width={2} dash="6 4" />
        <Arrow from={[0, 0]} to={P} color={Accent} width={3} />

        <text x={toX(A[0]) + 6} y={toY(A[1]) + 16} fill={Primary} fontSize={13}><SvgLabel text={Lab.a} /></text>
        <text x={toX(B[0]) + 10} y={toY(B[1]) - 6} fill={Fg} fontSize={13}><SvgLabel text={Lab.b} /></text>
        <text x={toX(P[0]) + 8} y={toY(P[1]) + 18} fill={Accent} fontSize={13}><SvgLabel text={Lab.p} /></text>
        <text x={toX((P[0] + B[0]) / 2) + 8} y={toY((P[1] + B[1]) / 2)} fill={NavyText} fontSize={12}><SvgLabel text={Lab.err} /></text>

        {ShowV && (
          <g>
            <circle cx={toX(V[0])} cy={toY(V[1])} r={5} fill={Primary} />
            <text x={toX(V[0]) - 8} y={toY(V[1]) + 18} fill={Primary} fontSize={13} textAnchor="end"><SvgLabel text={Lab.v} /></text>
            <circle cx={toX(V[0])} cy={toY(V[1])} r={16} fill="transparent" style={{ cursor: 'grab' }} {...VDrag} />
          </g>
        )}
        <circle cx={toX(B[0])} cy={toY(B[1])} r={6} fill={Fg} />
        <circle cx={toX(B[0])} cy={toY(B[1])} r={18} fill="transparent" style={{ cursor: 'grab' }} {...BDrag} aria-label={`${Lab.b} 끌기`} />
      </svg>
      <div style={{ fontSize: 13, lineHeight: 1.7, padding: '6px 8px 0' }}>
        {Row(Lab.p, `${fmt(dot(A, B))} / ${fmt(dot(A, A))} · ${Lab.a} = ${fmtVec(P)}`, Accent)}
        {Row(`‖${Lab.err}‖`, fmt(norm(Err)), NavyText)}
        {ShowV && Row(`‖${Lab.b} − ${Lab.v}‖`, fmt(norm(sub(B, V))), Primary)}
      </div>
    </div>
  )
}
