// 2 × 2 행렬식 = 두 행벡터가 이루는 평행사변형의 넓이 : 끝점을 끌거나 버튼으로 P2 · P3 · P4 · P5 를 해 본다
// 넓이가 보라면 det > 0, 남색이면 det < 0 (두 행의 순서가 뒤집힘)
import { useEffect, useMemo, useRef, useState } from 'react'
import { dragHandlers } from '../drag'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { fmt, parseVecs, type Vec } from '../vec'
import { applyOp, det2, expectedDet, type Op, type Rows } from './area'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const View = 320
const AnimMs = 600

type Labels = { r1: string; r2: string; det: string; swap: string; scale: string; shear: string; equal: string; reset: string }
const Default: Labels = { r1: 'row 1', r2: 'row 2', det: 'det', swap: 'row 1 ↔ row 2', scale: 'row 1 × k', shear: 'row 2 + a · row 1', equal: 'row 2 = row 1', reset: '처음으로' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

const Props: Record<Op, string> = { swap: 'P2', scale: 'P3', shear: 'P5', equal: 'P4' }

function readRows(s: unknown): Rows {
  try {
    const V = parseVecs(String(s ?? ''))
    if (V.length === 2 && V[0].length === 2) return [V[0], V[1]]
  } catch {
    // 아래 기본값
  }
  return [
    [2, 0.5],
    [1, 2],
  ]
}

const lerp = (a: Rows, b: Rows, t: number): Rows => [a[0].map((x, i) => x + (b[0][i] - x) * t), a[1].map((x, i) => x + (b[1][i] - x) * t)]

type ToScreen = (p: Vec) => [number, number]

function Arrow({ to, color, toS }: { to: Vec; color: string; toS: ToScreen }) {
  const [x1, y1] = toS([0, 0])
  const [x2, y2] = toS(to)
  const Len = Math.hypot(x2 - x1, y2 - y1)
  if (Len < 2) return null
  const [ux, uy] = [(x2 - x1) / Len, (y2 - y1) / Len]
  const H = Math.min(10, Len / 2)
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - ux * H * 0.8} y2={y2 - uy * H * 0.8} stroke={color} strokeWidth={3} />
      <polygon points={`${x2},${y2} ${x2 - ux * H - uy * H * 0.5},${y2 - uy * H + ux * H * 0.5} ${x2 - ux * H + uy * H * 0.5},${y2 - uy * H - ux * H * 0.5}`} fill={color} />
    </g>
  )
}

function OpButton({ text, tag, active, accent, onClick }: { text: string; tag?: string; active: boolean; accent: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ minHeight: 44, padding: '6px 10px', background: 'none', border: `1px solid ${active ? accent : Line}`, borderRadius: 10, color: Fg, fontSize: 13, cursor: 'pointer', touchAction: 'manipulation' }}
    >
      {text}
      {tag && <span style={{ color: Dim }}> ({tag})</span>}
    </button>
  )
}

export default function DetArea({ values }: VizProps) {
  const K = Number(values.k ?? 2)
  const A = Number(values.a ?? 1)
  const Snap = values.snap !== false
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 420
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Start = useMemo(() => readRows(values.rows), [values.rows])
  const [R, setR] = useState<Rows>(Start)
  const [Shown, setShown] = useState<Rows>(Start)
  const [Last, setLast] = useState<{ op: Op; before: number; after: number } | null>(null)
  const Raf = useRef(0)

  useEffect(() => {
    setR(Start)
    setShown(Start)
    setLast(null)
  }, [Start])
  useEffect(() => () => cancelAnimationFrame(Raf.current), [])

  const go = (next: Rows) => {
    cancelAnimationFrame(Raf.current)
    setR(next)
    if (Reduced) {
      setShown(next)
      return
    }
    const From = Shown
    const T0 = performance.now()
    const tick = (now: number) => {
      const T = Math.min(1, (now - T0) / AnimMs)
      const E = 1 - (1 - T) ** 3
      setShown(lerp(From, next, E))
      if (T < 1) Raf.current = requestAnimationFrame(tick)
    }
    Raf.current = requestAnimationFrame(tick)
  }

  const run = (op: Op) => {
    const Before = det2(R)
    const Next = applyOp(R, op, K, A)
    setLast({ op, before: Before, after: expectedDet(Before, op, K) })
    go(Next)
  }

  // 화면 범위 : 평행사변형이 다 들어오게 (최소 ±4)
  const Pts = [Shown[0], Shown[1], [Shown[0][0] + Shown[1][0], Shown[0][1] + Shown[1][1]]]
  const Half = Math.max(4, ...Pts.flat().map((x) => Math.abs(x) + 0.8))
  const U = View / (Half * 2)
  const toX = (x: number) => View / 2 + x * U
  const toY = (y: number) => View / 2 - y * U
  const toS: ToScreen = (p) => [toX(p[0]), toY(p[1])]
  const snap = (x: number) => (Snap ? Math.round(x * 2) / 2 : Math.round(x * 100) / 100)
  const drag = (i: 0 | 1) =>
    dragHandlers((sx, sy) => {
      const P: Vec = [snap((sx - View / 2) / U), snap((View / 2 - sy) / U)]
      const Next: Rows = i === 0 ? [P, R[1]] : [R[0], P]
      cancelAnimationFrame(Raf.current)
      setR(Next)
      setShown(Next)
      setLast(null)
    })

  const D = det2(Shown)
  const Fill = Math.abs(D) < 1e-9 ? 'none' : D > 0 ? Primary : NavyPoint
  const Poly = [[0, 0], Shown[0], Pts[2], Shown[1]].map((p) => `${toX(p[0])},${toY(p[1])}`).join(' ')

  const Grid: number[] = []
  for (let g = -Math.floor(Half); g <= Math.floor(Half); g++) Grid.push(g)
  const M = `[ ${fmt(R[0][0])}  ${fmt(R[0][1])} ; ${fmt(R[1][0])}  ${fmt(R[1][1])} ]`

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box' }}>
      <svg viewBox={`0 0 ${View} ${View}`} role="img" aria-label={`${Lab.det} ${M} = ${fmt(det2(R))}`} style={{ display: 'block', width: '100%', touchAction: 'none' }}>
        {Grid.map((g) => (
          <g key={g}>
            <line x1={toX(g)} y1={0} x2={toX(g)} y2={View} stroke={Line} strokeOpacity={g === 0 ? 1 : 0.35} />
            <line x1={0} y1={toY(g)} x2={View} y2={toY(g)} stroke={Line} strokeOpacity={g === 0 ? 1 : 0.35} />
          </g>
        ))}
        <polygon points={Poly} fill={Fill} fillOpacity={0.3} stroke={Fill === 'none' ? Accent : Fill} strokeDasharray="5 4" />
        <Arrow to={Shown[0]} color={Primary} toS={toS} />
        <Arrow to={Shown[1]} color={NavyText} toS={toS} />
        <text x={toX(Shown[0][0]) + 8} y={toY(Shown[0][1]) + 16} fill={Primary} fontSize={13}>{Lab.r1}</text>
        <text x={toX(Shown[1][0]) + 8} y={toY(Shown[1][1]) - 8} fill={NavyText} fontSize={13}>{Lab.r2}</text>
        {([0, 1] as const).map((i) => (
          <g key={i}>
            <circle cx={toX(Shown[i][0])} cy={toY(Shown[i][1])} r={5} fill={i === 0 ? Primary : NavyText} />
            <circle cx={toX(Shown[i][0])} cy={toY(Shown[i][1])} r={18} fill="transparent" style={{ cursor: 'grab' }} aria-label={`${i === 0 ? Lab.r1 : Lab.r2} 끌기`} {...drag(i)} />
          </g>
        ))}
      </svg>
      <div style={{ fontSize: 13, lineHeight: 1.7, padding: '6px 8px 0', color: Fg, fontVariantNumeric: 'tabular-nums' }}>
        <div>
          {Lab.det} {M} = {fmt(R[0][0])}·{fmt(R[1][1])} − {fmt(R[0][1])}·{fmt(R[1][0])} = <b style={{ color: Accent }}>{fmt(det2(R))}</b>
        </div>
        <div style={{ color: Last ? NavyText : Dim, minHeight: 22 }}>
          {Last ? `${Props[Last.op]} : ${Lab.det} ${fmt(Last.before)} → ${fmt(Last.after)}` : '넓이 = |det|, 보라 : det > 0 · 남색 : det < 0'}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', paddingTop: 8 }}>
        {(
          [
            ['swap', Lab.swap],
            ['scale', `${Lab.scale} (k = ${fmt(K)})`],
            ['shear', `${Lab.shear} (a = ${fmt(A)})`],
            ['equal', Lab.equal],
          ] as const
        ).map(([op, text]) => (
          <OpButton key={op} text={text} tag={Props[op]} active={Last?.op === op} accent={Accent} onClick={() => run(op)} />
        ))}
        <OpButton
          text={Lab.reset}
          active={false}
          accent={Accent}
          onClick={() => {
            setLast(null)
            go(Start)
          }}
        />
      </div>
    </div>
  )
}
