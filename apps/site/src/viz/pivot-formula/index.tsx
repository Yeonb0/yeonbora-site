// Pivot formula : E_ij(m) 와 P_ij 로 A 를 U 로 줄이며 행 교환 수 k 를 센다. 끝에 det A = (−1)^k · (U 의 대각 곱)
// 장면 안에서 계산을 움직여 보여 준다 : E 는 m · row j 가 row i 로 내려와 칸마다 더해지고, P 는 두 행이 자리를 바꾸고, 끝은 대각을 하나씩 곱한다
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { easeInOut, tween } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { fmt } from '../vec'
import { eliminationTerms, parseMatrix, pivotScenes, type Scene } from './pivot'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText, onPoint: OnPoint } = Role

const StepMs = 2600
const HoldMs = 3000
// 장면 안 움직임 : 한 칸 시간의 이만큼 안에 끝낸다
const AnimShare = 0.8
const RowH = 40
const CellW = 64
const Sub = '₀₁₂₃₄₅₆₇₈₉'
const Sup = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const sub = (n: number) => String(n).split('').map((d) => Sub[Number(d)]).join('')
const sup = (n: number) => String(n).split('').map((d) => Sup[Number(d)]).join('')
const paren = (x: number) => (x < 0 ? `(${fmt(x)})` : fmt(x))
const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
// 전체 t 중 [a, b] 구간의 진행도
const part = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))

type Labels = { start: string; end: string; swap: string }
const Default: Labels = { start: 'A', end: 'U', swap: '행 교환 수 k' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

function caption(S: Scene, Lab: Labels): string {
  switch (S.kind) {
    case 'start':
      return `${Lab.start} 에서 시작`
    case 'E':
      return `E${sub(S.i + 1)}${sub(S.j + 1)}(${fmt(S.mult)}) : row ${S.i + 1} + ${paren(S.mult)} · row ${S.j + 1} → det 그대로 (P5)`
    case 'P':
      return `P${sub(S.i + 1)}${sub(S.j + 1)} : row ${S.i + 1} ↔ row ${S.j + 1} → 부호 바꾸기 (P2)`
    case 'end':
      return `det ${Lab.start} = (−1)${sup(S.k)} · (${Lab.end} 의 대각 곱)`
  }
}

// 장면이 바뀔 때마다 0 → 1 로 가는 진행도. 한 칸 앞으로 갈 때만 움직이고, 뒤로 · 건너뛰기 · reduced 면 바로 1
function useSceneTime(k: number, ms: number, reduced: boolean): number {
  const [T, setT] = useState(1)
  const Prev = useRef(k)
  useEffect(() => {
    const Forward = k === Prev.current + 1 || (k === 0 && Prev.current !== 0)
    Prev.current = k
    if (reduced || !Forward) {
      setT(1)
      return
    }
    setT(0)
    let Raf = 0
    const T0 = performance.now()
    const tick = (now: number) => {
      const V = Math.min(1, (now - T0) / ms)
      setT(V)
      if (V < 1) Raf = requestAnimationFrame(tick)
    }
    Raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(Raf)
  }, [k, ms, reduced])
  return T
}

const cellBase: CSSProperties = {
  width: CellW,
  height: RowH,
  display: 'grid',
  placeItems: 'center',
  borderRadius: 6,
  fontVariantNumeric: 'tabular-nums',
  boxSizing: 'border-box',
}

export default function PivotFormula({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Loop = values.loop === true
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 420
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Scenes = useMemo<Scene[] | null>(() => {
    try {
      const M = parseMatrix(String(values.matrix ?? ''))
      return M.length >= 2 && M.length <= 5 ? pivotScenes(M) : null
    } catch {
      return null
    }
  }, [values.matrix])

  const Steps = useSteps(Scenes ? Scenes.length : 0, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Scenes ? Math.min(Steps.k, Scenes.length - 1) : 0
  const T = useSceneTime(k, (StepMs / Speed) * AnimShare, Reduced)

  if (!Scenes) {
    return <div style={{ background: Bg, color: Dim, borderRadius: 8, minHeight: 80, padding: 16, fontSize: 13 }}>2 × 2 ~ 5 × 5 정사각 행렬 (예 : 1,-2,0 / 2,-4,-3 / 0,1,2)</div>
  }

  const S = Scenes[k]
  const Prev = k > 0 ? Scenes[k - 1].m : S.m
  const N = S.m.length
  const K = S.kind === 'P' || S.kind === 'end' ? S.k : [...Scenes.slice(0, k + 1)].reverse().find((s): s is Extract<Scene, { kind: 'P' }> => s.kind === 'P')?.k ?? 0
  const Done = T >= 1

  // 행마다 그릴 값과 위치 (P 는 이전 행렬을 그리며 두 행을 옮긴다)
  const Rows = (S.kind === 'P' && !Done ? Prev : S.m).map((row, r) => {
    let Dy = 0
    if (S.kind === 'P' && !Done) {
      const E = easeInOut(T)
      if (r === S.i) Dy = (S.j - S.i) * RowH * E
      if (r === S.j) Dy = (S.i - S.j) * RowH * E
    }
    return { row, r, Dy }
  })

  // E : 1) m · row j 가 row j 자리에 나타나 2) row i 로 내려오고 3) 칸마다 "원래 + 더한 값" 4) 결과
  const Terms = S.kind === 'E' ? eliminationTerms(Prev, S.i, S.j, S.mult) : null
  const Ghost = S.kind === 'E' && !Done
    ? { show: part(T, 0, 0.15), y: (S.j + (S.i - S.j) * easeInOut(part(T, 0.15, 0.5))) * RowH, fade: 1 - part(T, 0.5, 0.6) }
    : null
  const Phase = S.kind === 'E' ? (T < 0.5 ? 'before' : T < 0.8 ? 'sum' : 'after') : 'after'

  // 끝 : 대각을 하나씩 켜며 곱을 쌓는다
  const Lit = S.kind === 'end' ? Math.min(N, Math.floor(T * (N + 0.999))) : N
  const Product = S.kind === 'end' ? S.diag.slice(0, Lit).map(paren).join(' · ') : ''

  const cellOf = (x: number, r: number, c: number) => {
    const Diag = S.kind === 'end' && r === c && c < Lit
    const Pivot = S.kind === 'E' && r === S.j && c === S.j
    const RowHit = (S.kind === 'E' && r === S.i) || (S.kind === 'P' && (r === S.i || r === S.j))
    const Style: CSSProperties = {
      ...cellBase,
      background: Diag ? Accent : Pivot ? NavyPoint : 'transparent',
      color: Diag ? OnPoint : RowHit ? Accent : Fg,
      fontWeight: Diag || RowHit ? 700 : 400,
      transition: tween(Reduced, 200, ['background']),
    }
    if (S.kind === 'E' && r === S.i && Terms) {
      const Tm = Terms[c]
      if (Phase === 'before') return <span key={c} style={{ ...Style, color: Fg, fontWeight: 400 }}>{fmt(Tm.from)}</span>
      if (Phase === 'sum')
        return (
          <span key={c} style={{ ...Style, fontSize: 12, color: NavyText, fontWeight: 400 }}>
            {fmt(Tm.from)} + {paren(Tm.add)}
          </span>
        )
      return <span key={c} style={Style}>{fmt(Tm.to)}</span>
    }
    return <span key={c} style={Style}>{fmt(x)}</span>
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '10px 8px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '6px 0', overflowX: 'auto' }}>
        <span style={{ color: Dim, fontSize: 14, minWidth: 18 }}>{S.kind === 'end' ? Lab.end : k === 0 ? Lab.start : ''}</span>
        <div
          role="img"
          aria-label={caption(S, Lab)}
          style={{ position: 'relative', boxSizing: 'content-box', flexShrink: 0, width: CellW * N, height: RowH * N, padding: '4px 8px', borderLeft: `2px solid ${Primary}`, borderRight: `2px solid ${Primary}`, fontSize: 15 }}
        >
          {Rows.map(({ row, r, Dy }) => (
            <div key={r} style={{ position: 'absolute', left: 8, top: 4 + r * RowH, display: 'flex', transform: `translateY(${Dy}px)` }}>
              {row.map((x, c) => cellOf(x, r, c))}
            </div>
          ))}
          {Ghost && Terms && S.kind === 'E' && (
            <div style={{ position: 'absolute', left: 8, top: 4 + Ghost.y, display: 'flex', opacity: Ghost.show * Ghost.fade, pointerEvents: 'none' }}>
              {Terms.map((t, c) => (
                <span key={c} style={{ ...cellBase, background: Bg, border: `1px dashed ${NavyPoint}`, color: NavyText, fontSize: 13 }}>
                  {fmt(t.add)}
                </span>
              ))}
              <span style={{ position: 'absolute', right: -6, top: 0, height: RowH, transform: 'translateX(100%)', display: 'grid', placeItems: 'center', color: NavyText, fontSize: 12, whiteSpace: 'nowrap' }}>
                {paren(S.mult)} · row {S.j + 1}
              </span>
            </div>
          )}
        </div>
        <span style={{ minWidth: 18 }} />
      </div>
      <div style={{ fontSize: 13, lineHeight: 1.7, padding: '6px 8px 0', minHeight: 66 }}>
        <div style={{ color: Fg }}>{caption(S, Lab)}</div>
        {S.kind === 'end' && (
          <div style={{ color: Fg }}>
            = (−1){sup(S.k)} · {Product || '…'}
            {Lit >= N && <b style={{ color: Accent }}> = {fmt(S.det)}</b>}
          </div>
        )}
        <div style={{ color: NavyText }}>
          {Lab.swap} = {K}
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${Line}`, marginTop: 6 }}>
        <StepControls k={k} last={Scenes.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
      </div>
    </div>
  )
}
