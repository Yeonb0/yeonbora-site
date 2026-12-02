// 2 × 2 행렬식 = 두 행벡터가 이루는 평행사변형의 넓이 : 끝점을 끌거나 버튼으로 P2 · P3 · P4 · P5 를 해 본다
// 넓이가 보라면 det > 0, 남색이면 det < 0 (두 행의 순서가 뒤집힘)
// 버튼을 누르면 1) 행렬에 연산 표시 2) 행이 바뀌며 넓이가 따라 변하고 3) 바뀐 det 식을 " = " 조각씩 펼친다
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { dragHandlers } from '../drag'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { fmt, parseVecs, type Vec } from '../vec'
import { applyOp, det2, expectedDet, formulaSegments, type Op, type Rows } from './area'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const View = 320
const AnimMs = 2400
const RowH = 34
const CellW = 52
// 장면 구간 : 연산 표시 [0, Cue) · 행 바뀜 [Cue, Move) · 식 펼치기 [Move, 1]
const Cue = 0.25
const Move = 0.65

type Labels = { r1: string; r2: string; det: string; swap: string; scale: string; shear: string; equal: string; reset: string }
const Default: Labels = { r1: 'row 1', r2: 'row 2', det: 'det', swap: 'row 1 ↔ row 2', scale: 'row 1 × k', shear: 'row 2 + a · row 1', equal: 'row 2 = row 1', reset: '처음으로' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

const Props: Record<Op, string> = { swap: 'P2', scale: 'P3', shear: 'P5', equal: 'P4' }

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => 1 - (1 - clamp01(x)) ** 3
const part = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
const n = (x: number) => (x < 0 ? `(${fmt(x)})` : fmt(x))
const expand = ([[a, b], [c, d]]: Rows) => `${n(a)}·${n(d)} − ${n(b)}·${n(c)}`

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

// 연산 한 번의 기록 : 전 · 후 행과 그때의 k · a
type Run = { op: Op; from: Rows; to: Rows; k: number; t: number }

const cellBase: CSSProperties = { width: CellW, height: RowH, display: 'grid', placeItems: 'center', fontVariantNumeric: 'tabular-nums', boxSizing: 'border-box', borderRadius: 6 }

// 2 × 2 행렬 : 장면 진행도 T 에 따라 연산을 칸 위에서 보여 준다
function MiniMatrix({ rows, run, T, accent }: { rows: Rows; run: Run | null; T: number; accent: string }) {
  const Animating = run !== null && T < 1
  const P = part(T, Cue, Move)
  const Base = Animating ? run.from : rows
  const Changed = run ? (run.op === 'swap' ? [0, 1] : run.op === 'scale' ? [0] : [1]) : []

  const cell = (r: number, c: number) => {
    const Hit = Changed.includes(r)
    const Style: CSSProperties = { ...cellBase, color: Hit && run ? accent : Fg, fontWeight: Hit && run ? 700 : 400 }
    if (!Animating || !run) return <span key={c} style={Style}>{fmt(rows[r][c])}</span>
    const X = run.from[r][c]
    const Dim2: CSSProperties = { ...Style, color: Fg, fontWeight: 400 }
    if (T < Cue) return <span key={c} style={{ ...Dim2, outline: Hit ? `1px dashed ${NavyPoint}` : 'none' }}>{fmt(X)}</span>
    if (T < Move) {
      if (run.op === 'scale' && r === 0) return <span key={c} style={{ ...Dim2, color: NavyText, fontSize: 12 }}>{n(run.k)}·{n(X)}</span>
      if (run.op === 'shear' && r === 1 && P >= 0.5) return <span key={c} style={{ ...Dim2, color: NavyText, fontSize: 12 }}>{n(X)} + {n(run.t * run.from[0][c])}</span>
      if (run.op === 'equal' && r === 1) return <span key={c} style={{ ...Dim2, color: P < 0.5 ? Fg : accent, opacity: P < 0.5 ? 1 - P * 2 : (P - 0.5) * 2 }}>{fmt(P < 0.5 ? X : run.from[0][c])}</span>
      return <span key={c} style={Dim2}>{fmt(X)}</span>
    }
    return <span key={c} style={Style}>{fmt(run.to[r][c])}</span>
  }

  // 행 위치 : 바꾸기 장면에서만 움직인다. 장면이 끝나면 run.to 순서로 그리므로 제자리
  const dy = (r: number) => (Animating && run.op === 'swap' && T < Move ? (r === 0 ? 1 : -1) * RowH * ease(P) : 0)
  // shear : t · row 1 이 row 1 자리에 나타나 row 2 로 내려온다
  const Ghost = Animating && run.op === 'shear' && T < Move && P < 0.5 ? { y: RowH * ease(part(T, Cue, Cue + (Move - Cue) / 2)), op: part(T, 0, Cue) } : null

  return (
    <div style={{ position: 'relative', boxSizing: 'content-box', flexShrink: 0, width: CellW * 2, height: RowH * 2, padding: '2px 6px', borderLeft: `2px solid ${Primary}`, borderRight: `2px solid ${Primary}`, fontSize: 14 }}>
      {[0, 1].map((r) => (
        <div key={r} style={{ position: 'absolute', left: 6, top: 2 + r * RowH, display: 'flex', transform: `translateY(${dy(r)}px)` }}>
          {[0, 1].map((c) => cell(r, c))}
        </div>
      ))}
      {Ghost && run && (
        <div style={{ position: 'absolute', left: 6, top: 2 + Ghost.y, display: 'flex', opacity: Ghost.op, pointerEvents: 'none' }}>
          {[0, 1].map((c) => (
            <span key={c} style={{ ...cellBase, background: Bg, border: `1px dashed ${NavyPoint}`, color: NavyText, fontSize: 12 }}>
              {fmt(run.t * run.from[0][c])}
            </span>
          ))}
        </div>
      )}
      {Animating && run.op === 'scale' && T < Move && (
        <span style={{ position: 'absolute', left: -8, top: 2, height: RowH, transform: 'translateX(-100%)', display: 'grid', placeItems: 'center', color: NavyText, fontSize: 12, opacity: part(T, 0, Cue) }}>× {n(run.k)}</span>
      )}
      {Animating && run.op === 'shear' && T < Move && (
        <span style={{ position: 'absolute', left: -8, top: 2 + RowH, height: RowH, transform: 'translateX(-100%)', display: 'grid', placeItems: 'center', color: NavyText, fontSize: 12, opacity: part(T, 0, Cue) }}>+ {n(run.t)}·r₁</span>
      )}
    </div>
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
  const [Last, setLast] = useState<Run | null>(null)
  const [T, setT] = useState(1)
  const Raf = useRef(0)

  useEffect(() => {
    cancelAnimationFrame(Raf.current)
    setR(Start)
    setLast(null)
    setT(1)
  }, [Start])
  useEffect(() => () => cancelAnimationFrame(Raf.current), [])

  const play = () => {
    cancelAnimationFrame(Raf.current)
    if (Reduced) {
      setT(1)
      return
    }
    setT(0)
    const T0 = performance.now()
    const tick = (now: number) => {
      const V = Math.min(1, (now - T0) / AnimMs)
      setT(V)
      if (V < 1) Raf.current = requestAnimationFrame(tick)
    }
    Raf.current = requestAnimationFrame(tick)
  }

  const run = (op: Op) => {
    const Next = applyOp(R, op, K, A)
    setLast({ op, from: R, to: Next, k: K, t: A })
    setR(Next)
    play()
  }

  const Animating = Last !== null && T < 1
  const Shown: Rows = Animating ? lerp(Last.from, Last.to, ease(part(T, Cue, Move))) : R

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
      cancelAnimationFrame(Raf.current)
      setR(i === 0 ? [P, R[1]] : [R[0], P])
      setLast(null)
      setT(1)
    })

  const D = det2(Shown)
  const Fill = Math.abs(D) < 1e-9 ? 'none' : D > 0 ? Primary : NavyPoint
  const Poly = [[0, 0], Shown[0], Pts[2], Shown[1]].map((p) => `${toX(p[0])},${toY(p[1])}`).join(' ')

  const Grid: number[] = []
  for (let g = -Math.floor(Half); g <= Math.floor(Half); g++) Grid.push(g)

  // 식 : 연산이 있으면 "전" 한 줄 + "후" 조각을 하나씩, 없으면 지금 행렬의 식 한 줄
  const Segs = Last ? formulaSegments(Last.from, Last.op, Last.k, Last.t) : []
  const Shown2 = Last ? (T < Move ? 0 : Math.max(1, Math.ceil(part(T, Move, 0.95) * Segs.length))) : 0
  const Before = Last ? det2(Last.from) : 0

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '8px 8px 10px', boxSizing: 'border-box' }}>
      <svg viewBox={`0 0 ${View} ${View}`} role="img" aria-label={`${Lab.det} = ${fmt(det2(R))}`} style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'none' }}>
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

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '8px 8px 0', flexWrap: 'wrap' }}>
        <div style={{ paddingLeft: 40 }}>
          <MiniMatrix rows={R} run={Last} T={T} accent={Accent} />
        </div>
        <div style={{ flex: '1 1 180px', fontSize: 13, lineHeight: 1.7, color: Fg, fontVariantNumeric: 'tabular-nums', minHeight: 66 }}>
          {Last ? (
            <>
              <div style={{ color: Dim }}>
                {Lab.det} = {expand(Last.from)} = {fmt(Before)}
              </div>
              <div>
                <span style={{ color: NavyText }}>{Props[Last.op]} → </span>
                {Lab.det} ={' '}
                {Segs.slice(0, Shown2).map((s, i) => (
                  <span key={i}>
                    {i > 0 && ' = '}
                    {i === Segs.length - 1 ? <b style={{ color: Accent }}>{s}</b> : s}
                  </span>
                ))}
                {Shown2 === 0 && <span style={{ color: Dim }}>…</span>}
              </div>
              <div style={{ color: NavyText, opacity: Shown2 >= Segs.length ? 1 : 0 }}>
                {Lab.det} {fmt(Before)} → {fmt(expectedDet(Before, Last.op, Last.k))}
              </div>
            </>
          ) : (
            <>
              <div>
                {Lab.det} = {expand(R)} = <b style={{ color: Accent }}>{fmt(det2(R))}</b>
              </div>
              <div style={{ color: Dim }}>넓이 = |det|, 보라 : det &gt; 0 · 남색 : det &lt; 0</div>
            </>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', paddingTop: 10 }}>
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
            cancelAnimationFrame(Raf.current)
            setR(Start)
            setLast(null)
            setT(1)
          }}
        />
      </div>
    </div>
  )
}
