// 네 기본 부분 공간 : m · n · r 을 바꾸면 ℝⁿ = C(Aᵀ) ⊕ N(A), ℝᵐ = C(A) ⊕ N(Aᵀ) 의 칸 수 (차원) 가 바뀐다
import { useEffect, useState, type CSSProperties } from 'react'
import { contrast, Role } from '../palette'
import type { VizProps } from '../types'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: Navy, navyText: NavyText } = Role

type Key = 'row' | 'null' | 'col' | 'left'

type Labels = { domain: string; codomain: string; map: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { domain: L.domain ?? '', codomain: L.codomain ?? '', map: L.map ?? '' }
}

// 필기 (2.4 상자 · Remarks) 의 내용 그대로
const Info: Record<Key, { name: string; set: string; dim: (m: number, n: number, r: number) => string; basis: string }> = {
  row: { name: 'Row Space of A', set: 'C(Aᵀ) = { Aᵀy : y ∈ ℝᵐ }', dim: (_m, _n, r) => `dim C(Aᵀ) = r = ${r}`, basis: '{ nonzero rows of U (R) }' },
  null: { name: 'Null space of A', set: 'N(A) = { x ∈ ℝⁿ : Ax = 0 }', dim: (_m, n, r) => `dim N(A) = n - r = ${n - r}`, basis: '{ special solutions }' },
  col: { name: 'Column Space of A', set: 'C(A) = { Ax : x ∈ ℝⁿ }', dim: (_m, _n, r) => `dim C(A) = r = ${r}`, basis: '{ pivot columns of A }' },
  left: { name: 'Left nullspace of A', set: 'N(Aᵀ) = { y ∈ ℝᵐ : Aᵀy = 0 }', dim: (m, _n, r) => `dim N(Aᵀ) = m - r = ${m - r}`, basis: '{ last (m - r) rows of E } (EA = R)' },
}

const clampInt = (v: unknown, lo: number, hi: number, d: number) => {
  const x = Math.round(Number(v))
  return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d
}

const MaxDim = 6

export default function FourSubspaces({ values }: VizProps) {
  const Size = Number(values.size) || 460
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Lab = readLabels(values.labels)
  const M0 = clampInt(values.m, 1, MaxDim, 3)
  const N0 = clampInt(values.n, 1, MaxDim, 4)
  const R0 = clampInt(values.r, 0, Math.min(M0, N0), 2)

  const [m, setM] = useState(M0)
  const [n, setN] = useState(N0)
  const [r, setR] = useState(R0)
  const [sel, setSel] = useState<Key>('row')
  useEffect(() => {
    setM(M0)
    setN(N0)
    setR(R0)
  }, [M0, N0, R0])

  const rr = Math.min(r, m, n)
  const U = 30
  const BarW = 96
  const Top = 46
  const W = 460
  const LX = 92
  const RX = W - 92 - BarW

  // 두 막대는 0 (원점) 높이를 맞춘다 : 위는 C(Aᵀ) · C(A), 아래는 N(A) · N(Aᵀ)
  const Mid = Top + Math.max(rr, 1) * U
  const H = Mid + Math.max(n - rr, m - rr, 1) * U + 20
  const blocks: { key: Key; x: number; y: number; h: number; units: number; fill: string; label: string }[] = [
    { key: 'row', x: LX, y: Mid - rr * U, h: rr * U, units: rr, fill: Primary, label: 'C(Aᵀ)' },
    { key: 'null', x: LX, y: Mid, h: (n - rr) * U, units: n - rr, fill: Navy, label: 'N(A)' },
    { key: 'col', x: RX, y: Mid - rr * U, h: rr * U, units: rr, fill: Primary, label: 'C(A)' },
    { key: 'left', x: RX, y: Mid, h: (m - rr) * U, units: m - rr, fill: Navy, label: 'N(Aᵀ)' },
  ]
  const byKey = Object.fromEntries(blocks.map((b) => [b.key, b])) as Record<Key, (typeof blocks)[number]>

  const Arrow = (x1: number, y1: number, x2: number, y2: number, label: string, id: string, below = false) => (
    <g key={id}>
      <line x1={x1} y1={y1} x2={x2 - 6} y2={y2} stroke={Fg} strokeWidth={1.5} markerEnd="url(#fs-head)" />
      <text x={below ? x1 + 10 : (x1 + x2) / 2} y={below ? y1 + 18 : (y1 + y2) / 2 - 7} fill={Fg} fontSize={12} textAnchor={below ? 'start' : 'middle'} fontFamily="ui-monospace, monospace">
        {label}
      </text>
    </g>
  )

  const Row = byKey.row
  const Col = byKey.col
  const Null = byKey.null
  const I = Info[sel]

  const Slider = (name: string, v: number, lo: number, hi: number, set: (x: number) => void) => (
    <label style={SliderStyle}>
      <span style={{ minWidth: 44, fontFamily: 'ui-monospace, monospace' }}>
        {name} = {v}
      </span>
      <input type="range" min={lo} max={hi} step={1} value={v} onChange={(e) => set(Number(e.target.value))} style={{ flex: 1, accentColor: Primary, minHeight: 32 }} aria-label={name} />
    </label>
  )

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '4px 0 10px', color: Fg }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`m = ${m}, n = ${n}, r = ${rr}`} style={{ display: 'block', width: '100%' }}>
        <defs>
          <marker id="fs-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill={Fg} />
          </marker>
        </defs>
        <text x={LX + BarW / 2} y={18} fill={Fg} fontSize={14} textAnchor="middle">
          ℝ<tspan baselineShift="super" fontSize={10}>n</tspan> (n = {n})
        </text>
        <text x={LX + BarW / 2} y={34} fill={Dim} fontSize={11} textAnchor="middle">
          {Lab.domain}
        </text>
        <text x={RX + BarW / 2} y={18} fill={Fg} fontSize={14} textAnchor="middle">
          ℝ<tspan baselineShift="super" fontSize={10}>m</tspan> (m = {m})
        </text>
        <text x={RX + BarW / 2} y={34} fill={Dim} fontSize={11} textAnchor="middle">
          {Lab.codomain}
        </text>

        {blocks.map((b) => {
          const On = b.key === sel
          return (
            <g key={b.key} onClick={() => setSel(b.key)} style={{ cursor: 'pointer' }} role="button" aria-label={Info[b.key].name}>
              {b.units === 0 ? (
                <line x1={b.x} y1={Mid} x2={b.x + BarW} y2={Mid} stroke={On ? Accent : b.fill} strokeWidth={3} strokeDasharray="4 3" />
              ) : (
                <rect x={b.x} y={b.y} width={BarW} height={b.h} rx={4} fill={b.fill} fillOpacity={On ? 0.55 : 0.28} stroke={On ? Accent : b.fill} strokeWidth={On ? 2.5 : 1.5} />
              )}
              {Array.from({ length: Math.max(b.units - 1, 0) }, (_, i) => (
                <line key={i} x1={b.x + 6} y1={b.y + (i + 1) * U} x2={b.x + BarW - 6} y2={b.y + (i + 1) * U} stroke={Line} strokeDasharray="3 3" />
              ))}
              <text x={b.key === 'row' || b.key === 'null' ? b.x - 8 : b.x + BarW + 8} y={b.units === 0 ? (b.key === 'row' || b.key === 'col' ? Mid - 8 : Mid + 14) : b.y + b.h / 2} fill={b.key === 'null' || b.key === 'left' ? NavyText : Fg} fontSize={12} textAnchor={b.key === 'row' || b.key === 'null' ? 'end' : 'start'} dominantBaseline="middle" fontFamily="ui-monospace, monospace">
                {b.label}
              </text>
              <text x={b.key === 'row' || b.key === 'null' ? b.x - 8 : b.x + BarW + 8} y={(b.units === 0 ? (b.key === 'row' || b.key === 'col' ? Mid - 8 : Mid + 14) : b.y + b.h / 2) + 15} fill={Dim} fontSize={11} textAnchor={b.key === 'row' || b.key === 'null' ? 'end' : 'start'} dominantBaseline="middle">
                dim {b.units}
              </text>
            </g>
          )
        })}

        {/* 직교 표시 : 두 부분 공간이 0 에서 만난다 */}
        {[LX, RX].map((x) => (
          <g key={`o${x}`}>
            <path d={`M${x + BarW / 2 - 8} ${Mid}v-8h8`} fill="none" stroke={Fg} strokeOpacity={0.7} />
            <circle cx={x + BarW / 2} cy={Mid} r={3.5} fill={Fg} />
          </g>
        ))}
        <text x={RX + BarW / 2 + 8} y={Mid + 13} fill={Fg} fontSize={11} fontFamily="ui-monospace, monospace">
          0
        </text>

        {rr > 0 && Arrow(Row.x + BarW, Row.y + Row.h / 2, Col.x, Col.y + Col.h / 2, Lab.map, 'a1')}
        {n - rr > 0 && Arrow(Null.x + BarW, Null.y + Math.min(Null.h / 2, U), RX + BarW / 2 - 4, Mid + 2, 'Ax = 0', 'a2', true)}
      </svg>

      <div style={{ padding: '0 14px', display: 'grid', gap: 2 }}>
        {Slider('m', m, 1, MaxDim, (x) => {
          setM(x)
          setR((v) => Math.min(v, x, n))
        })}
        {Slider('n', n, 1, MaxDim, (x) => {
          setN(x)
          setR((v) => Math.min(v, m, x))
        })}
        {Slider('r', rr, 0, Math.min(m, n), setR)}
      </div>

      <div style={{ margin: '8px 14px 0', padding: '8px 10px', border: `1px solid ${Line}`, borderRadius: 6, fontSize: 13, lineHeight: 1.6 }}>
        <div style={{ display: 'inline-block', padding: '0 6px', borderRadius: 4, background: Accent, color: OnAccent, fontWeight: 600 }}>{I.name}</div>
        <div style={{ fontFamily: 'ui-monospace, monospace' }}>{I.set}</div>
        <div style={{ fontFamily: 'ui-monospace, monospace' }}>{I.dim(m, n, rr)}</div>
        <div style={{ color: Dim }}>a basis : {I.basis}</div>
      </div>
    </div>
  )
}

const SliderStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: Fg }
