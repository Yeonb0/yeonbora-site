// 네 부분공간 : ℝⁿ 의 C(Aᵀ) ⊥ N(A), ℝᵐ 의 C(A) ⊥ N(Aᵀ)
// x 를 끌면 x = x_r + x_n 으로 나뉘고, L_A 가 x 와 x_r 을 같은 Ax 로, x_n 을 0 으로 보낸다
import { useMemo, useState } from 'react'
import { dragHandlers } from '../drag'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { fmtVec, scale, type Vec } from '../vec'
import { HtmlLabel, SvgLabel } from '../label'
import { parseMat, split, subspaces, type Mat2 } from './split'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const Panel = 280
const Gap = 56
const W = Panel * 2 + Gap
const H = Panel + 40
const Top = 30
const LeftHalf = 4

type Labels = { rn: string; rm: string; row: string; nul: string; col: string; left: string; x: string; xr: string; xn: string; ax: string; map: string }
const Default: Labels = { rn: 'ℝⁿ', rm: 'ℝᵐ', row: 'C(Aᵀ)', nul: 'N(A)', col: 'C(A)', left: 'N(Aᵀ)', x: 'x', xr: 'x_r', xn: 'x_n', ax: 'Ax', map: 'L_A' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

// 패널 하나의 좌표 변환 : 가운데가 원점
const frame = (ox: number, half: number) => {
  const U = Panel / (half * 2)
  return {
    x: (v: Vec) => ox + Panel / 2 + v[0] * U,
    y: (v: Vec) => Top + Panel / 2 - v[1] * U,
    back: (sx: number, sy: number): Vec => [(sx - ox - Panel / 2) / U, (Top + Panel / 2 - sy) / U],
    half,
  }
}
type Frame = ReturnType<typeof frame>

function Arrow({ f, from, to, color, width = 2, dash }: { f: Frame; from: Vec; to: Vec; color: string; width?: number; dash?: string }) {
  const [x1, y1, x2, y2] = [f.x(from), f.y(from), f.x(to), f.y(to)]
  const Len = Math.hypot(x2 - x1, y2 - y1)
  if (Len < 2) return null
  const [ux, uy] = [(x2 - x1) / Len, (y2 - y1) / Len]
  const Hd = Math.min(8, Len / 2)
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - ux * Hd * 0.8} y2={y2 - uy * Hd * 0.8} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon points={`${x2},${y2} ${x2 - ux * Hd - uy * Hd * 0.5},${y2 - uy * Hd + ux * Hd * 0.5} ${x2 - ux * Hd + uy * Hd * 0.5},${y2 - uy * Hd - ux * Hd * 0.5}`} fill={color} />
    </g>
  )
}

// 원점을 지나는 직선 (부분공간) + 이름
function Sub({ f, dir, color, label }: { f: Frame; dir: Vec; color: string; label: string }) {
  const E = scale(dir, f.half * 1.5)
  const L = scale(dir, f.half * 0.78)
  return (
    <g>
      <line x1={f.x(scale(E, -1))} y1={f.y(scale(E, -1))} x2={f.x(E)} y2={f.y(E)} stroke={color} strokeWidth={6} strokeOpacity={0.35} strokeLinecap="round" />
      <text x={f.x(L) + 6} y={f.y(L) - 6} fill={color} fontSize={13}><SvgLabel text={label} /></text>
    </g>
  )
}

function Box({ ox, title }: { ox: number; title: string }) {
  return (
    <g>
      <rect x={ox} y={Top} width={Panel} height={Panel} rx={8} fill="none" stroke={Line} />
      <text x={ox + 8} y={Top - 8} fill={Dim} fontSize={13}><SvgLabel text={title} /></text>
    </g>
  )
}

export default function FourSubspaces({ values }: VizProps) {
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 560
  const Lab = readLabels(values.labels)
  const A = useMemo<Mat2 | null>(() => {
    try {
      return parseMat(String(values.matrix ?? ''))
    } catch {
      return null
    }
  }, [values.matrix])
  const [X, setX] = useState<Vec>([2.2, 0.6])

  if (!A) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const S = subspaces(A)
  const { xr: Xr, xn: Xn, ax: Ax } = split(A, X)
  const Fro = Math.hypot(A[0][0], A[0][1], A[1][0], A[1][1])
  const Lf = frame(0, LeftHalf)
  const Rf = frame(Panel + Gap, Math.max(LeftHalf, Math.ceil(Fro * LeftHalf * 1.1)))
  const Clamp = (v: number) => Math.max(-LeftHalf + 0.3, Math.min(LeftHalf - 0.3, v))
  const XDrag = dragHandlers((sx, sy) => {
    const P = Lf.back(sx, sy)
    setX([Clamp(P[0]), Clamp(P[1])])
  })
  const Origin: Vec = [0, 0]

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: 8, boxSizing: 'border-box' }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Lab.x} = ${fmtVec(X)}, ${Lab.ax} = ${fmtVec(Ax)}`.replace(/[_^{}]/g, '')} style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'none' }}>
        <defs>
          <clipPath id="fs-left"><rect x={0} y={Top} width={Panel} height={Panel} rx={8} /></clipPath>
          <clipPath id="fs-right"><rect x={Panel + Gap} y={Top} width={Panel} height={Panel} rx={8} /></clipPath>
        </defs>
        <Box ox={0} title={`${Lab.rn}  (${Lab.row} ⊥ ${Lab.nul})`} />
        <Box ox={Panel + Gap} title={`${Lab.rm}  (${Lab.col} ⊥ ${Lab.left})`} />
        <line x1={Panel + 8} y1={Top + Panel / 2} x2={Panel + Gap - 10} y2={Top + Panel / 2} stroke={Dim} strokeWidth={1.5} />
        <polygon points={`${Panel + Gap - 4},${Top + Panel / 2} ${Panel + Gap - 12},${Top + Panel / 2 - 5} ${Panel + Gap - 12},${Top + Panel / 2 + 5}`} fill={Dim} />
        <text x={Panel + Gap / 2} y={Top + Panel / 2 - 10} fill={Dim} fontSize={13} textAnchor="middle"><SvgLabel text={Lab.map} /></text>

        <g clipPath="url(#fs-left)">
          {S.rank === 1 && <Sub f={Lf} dir={S.row as Vec} color={Primary} label={Lab.row} />}
          {S.rank === 1 && <Sub f={Lf} dir={S.nul as Vec} color={NavyPoint} label={Lab.nul} />}
          {S.rank !== 1 && (
            <text x={Lf.x(Origin)} y={Top + Panel - 12} fill={Dim} fontSize={12} textAnchor="middle">
              <SvgLabel text={S.rank === 2 ? `${Lab.row} = ${Lab.rn}, ${Lab.nul} = Z` : `${Lab.row} = Z, ${Lab.nul} = ${Lab.rn}`} />
            </text>
          )}
          <line x1={Lf.x(X)} y1={Lf.y(X)} x2={Lf.x(Xr)} y2={Lf.y(Xr)} stroke={Dim} strokeDasharray="3 4" />
          <line x1={Lf.x(X)} y1={Lf.y(X)} x2={Lf.x(Xn)} y2={Lf.y(Xn)} stroke={Dim} strokeDasharray="3 4" />
          <Arrow f={Lf} from={Origin} to={Xr} color={Primary} width={3} />
          <Arrow f={Lf} from={Origin} to={Xn} color={NavyText} width={3} />
          <Arrow f={Lf} from={Origin} to={X} color={Fg} />
          <text x={Lf.x(Xr) + 6} y={Lf.y(Xr) + 16} fill={Primary} fontSize={13}><SvgLabel text={Lab.xr} /></text>
          <text x={Lf.x(Xn) + 6} y={Lf.y(Xn) + 16} fill={NavyText} fontSize={13}><SvgLabel text={Lab.xn} /></text>
          <text x={Lf.x(X) + 10} y={Lf.y(X) - 8} fill={Fg} fontSize={13}><SvgLabel text={Lab.x} /></text>
          <circle cx={Lf.x(X)} cy={Lf.y(X)} r={6} fill={Fg} />
          <circle cx={Lf.x(X)} cy={Lf.y(X)} r={18} fill="transparent" style={{ cursor: 'grab' }} {...XDrag} aria-label={`${Lab.x} 끌기`} />
        </g>

        <g clipPath="url(#fs-right)">
          {S.rank === 1 && <Sub f={Rf} dir={S.col as Vec} color={Primary} label={Lab.col} />}
          {S.rank === 1 && <Sub f={Rf} dir={S.left as Vec} color={NavyPoint} label={Lab.left} />}
          {S.rank !== 1 && (
            <text x={Rf.x(Origin)} y={Top + Panel - 12} fill={Dim} fontSize={12} textAnchor="middle">
              <SvgLabel text={S.rank === 2 ? `${Lab.col} = ${Lab.rm}, ${Lab.left} = Z` : `${Lab.col} = Z, ${Lab.left} = ${Lab.rm}`} />
            </text>
          )}
          <Arrow f={Rf} from={Origin} to={Ax} color={Accent} width={3} />
          <circle cx={Rf.x(Ax)} cy={Rf.y(Ax)} r={5} fill={Accent} />
          <text x={Rf.x(Ax) + 8} y={Rf.y(Ax) - 8} fill={Accent} fontSize={13}><SvgLabel text={`${Lab.ax} = A${Lab.xr}`} /></text>
          <circle cx={Rf.x(Origin)} cy={Rf.y(Origin)} r={4} fill={NavyText} />
          <text x={Rf.x(Origin) + 8} y={Rf.y(Origin) + 18} fill={NavyText} fontSize={12}><SvgLabel text={`A${Lab.xn} = 0`} /></text>
        </g>
      </svg>
      <div style={{ color: Dim, fontSize: 13, padding: '6px 8px 0', fontVariantNumeric: 'tabular-nums' }}>
        A = [{A[0].join(', ')} ; {A[1].join(', ')}] · <HtmlLabel text={Lab.x} /> = {fmtVec(X)} · <HtmlLabel text={Lab.xr} /> = {fmtVec(Xr)} · <HtmlLabel text={Lab.xn} /> = {fmtVec(Xn)} · <HtmlLabel text={Lab.ax} /> = {fmtVec(Ax)}
      </div>
    </div>
  )
}
