// Pivot formula : E_ij(m) 와 P_ij 로 A 를 U 로 줄이며 행 교환 수 k 를 센다. 끝에 det A = (−1)^k · (U 의 대각 곱)
import { useMemo } from 'react'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { fmt } from '../vec'
import { parseMatrix, pivotScenes, type Scene } from './pivot'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText, onPoint: OnPoint } = Role

const StepMs = 1600
const HoldMs = 2600
const Sub = '₀₁₂₃₄₅₆₇₈₉'
const Sup = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const sub = (n: number) => String(n).split('').map((d) => Sub[Number(d)]).join('')
const sup = (n: number) => String(n).split('').map((d) => Sup[Number(d)]).join('')

type Labels = { start: string; end: string; swap: string }
const Default: Labels = { start: 'A', end: 'U', swap: '행 교환 수 k' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

function caption(S: Scene, Lab: Labels): string {
  switch (S.kind) {
    case 'start':
      return `${Lab.start} 에서 시작`
    case 'E':
      return `E${sub(S.i + 1)}${sub(S.j + 1)}(${fmt(S.mult)}) : row ${S.i + 1} + (${fmt(S.mult)}) · row ${S.j + 1} → det 그대로 (P5)`
    case 'P':
      return `P${sub(S.i + 1)}${sub(S.j + 1)} : row ${S.i + 1} ↔ row ${S.j + 1} → 부호 바꾸기 (P2)`
    case 'end':
      return `det ${Lab.start} = (−1)${sup(S.k)} · ${S.diag.map((d) => `(${fmt(d)})`).join(' · ')} = ${fmt(S.det)}`
  }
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

  if (!Scenes) {
    return <div style={{ background: Bg, color: Dim, borderRadius: 8, minHeight: 80, padding: 16, fontSize: 13 }}>2 × 2 ~ 5 × 5 정사각 행렬 (예 : 1,-2,0 / 2,-4,-3 / 0,1,2)</div>
  }

  const k = Math.min(Steps.k, Scenes.length - 1)
  const S = Scenes[k]
  const N = S.m.length
  const K = S.kind === 'P' || S.kind === 'end' ? S.k : [...Scenes.slice(0, k + 1)].reverse().find((s): s is Extract<Scene, { kind: 'P' }> => s.kind === 'P')?.k ?? 0
  const Changed = new Set(S.kind === 'E' ? [S.i] : S.kind === 'P' ? [S.i, S.j] : [])

  const cellStyle = (r: number, c: number) => {
    const Diag = S.kind === 'end' && r === c
    const Pivot = S.kind === 'E' && r === S.j && c === S.j
    const Row = Changed.has(r)
    return {
      minWidth: 40,
      padding: '6px 4px',
      textAlign: 'center' as const,
      borderRadius: 6,
      fontVariantNumeric: 'tabular-nums' as const,
      background: Diag ? Accent : Pivot ? NavyPoint : 'transparent',
      color: Diag ? OnPoint : Row ? Accent : Fg,
      fontWeight: Diag || Row ? 700 : 400,
    }
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: '10px 8px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '6px 0' }}>
        <span style={{ color: Dim, fontSize: 14, minWidth: 18 }}>{S.kind === 'end' ? Lab.end : k === 0 ? Lab.start : ''}</span>
        <div role="img" aria-label={caption(S, Lab)} style={{ display: 'grid', gridTemplateColumns: `repeat(${N}, auto)`, gap: 2, padding: '4px 8px', borderLeft: `2px solid ${Primary}`, borderRight: `2px solid ${Primary}`, fontSize: 15 }}>
          {S.m.flatMap((row, r) => row.map((x, c) => <span key={`${r}-${c}`} style={cellStyle(r, c)}>{fmt(x)}</span>))}
        </div>
      </div>
      <div style={{ fontSize: 13, lineHeight: 1.7, padding: '6px 8px 0', minHeight: 44 }}>
        <div style={{ color: Fg }}>{caption(S, Lab)}</div>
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
