// Gram-Schmidt 과정 (ℝ³) : a_j 에서 앞의 r_i 위 정사영을 빼 r_j 를 만들고, 끝에 q_j = r_j / ‖r_j‖
// 바탕을 좌우로 끌면 돌려 볼 수 있다
import { useMemo, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { easeOut, tween, tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { add, fmtVec, norm, parseVecs, scale, type Vec } from '../vec'
import { gramSchmidt, scenes, type GsResult } from './gs'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const View = 320
const Pitch = (25 * Math.PI) / 180
const StepMs = 1600
const HoldMs = 2600
const Sub = '₀₁₂₃₄₅₆₇₈₉'
const sub = (j: number) => String(j + 1).split('').map((d) => Sub[Number(d)]).join('')

type Labels = { a: string; r: string; q: string; proj: string }
const Default: Labels = { a: 'a', r: 'r', q: 'q', proj: 'projection' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

export default function GramSchmidt({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Loop = values.loop === true
  const Accent = String(values.accent ?? Role.point)
  const Size = Number(values.size) || 420
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()
  const [Yaw, setYaw] = useState<number | null>(null)
  const [DragX, setDragX] = useState<number | null>(null)
  const YawDeg = Yaw ?? Number(values.yaw ?? 300)

  const Data = useMemo<{ as: Vec[]; gs: GsResult } | null>(() => {
    try {
      const As = parseVecs(String(values.vectors ?? ''))
      if (As.length === 0 || As.length > 3 || As[0].length > 3) return null
      const As3 = As.map((a) => [a[0] ?? 0, a[1] ?? 0, a[2] ?? 0])
      return { as: As3, gs: gramSchmidt(As3) }
    } catch {
      return null
    }
  }, [values.vectors])

  const Scenes = useMemo(() => scenes(Data?.as.length ?? 0), [Data])
  const Steps = useSteps(Data ? Scenes.length : 0, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  // 단계 사이 전환 : 이번 장면에 새로 생긴 벡터는 시작점에서 뻗어 나가고, 흐려지는 벡터는 서서히
  const GrowT = easeOut(useSceneTime(Math.min(Steps.k, Math.max(Scenes.length - 1, 0)), tweenMs(StepMs, Speed) * 2, Reduced))
  const Fade = tween(Reduced, tweenMs(StepMs, Speed), ['opacity'])

  if (!Data) {
    return <div style={{ background: Bg, color: Dim, borderRadius: 8, minHeight: 80, padding: 16, fontSize: 13 }}>ℝ³ 의 일차독립 벡터 1 ~ 3개</div>
  }

  const { as: As, gs: G } = Data
  const k = Math.min(Steps.k, Scenes.length - 1)
  const S = Scenes[k]

  const Y = (YawDeg * Math.PI) / 180
  const Max = Math.max(...As.map(norm), ...G.r.map(norm), 1)
  const U = (View * 0.36) / Max
  const toS = (v: Vec): [number, number] => {
    const X1 = v[0] * Math.cos(Y) - v[1] * Math.sin(Y)
    const Y1 = v[0] * Math.sin(Y) + v[1] * Math.cos(Y)
    return [View / 2 + X1 * U, View * 0.58 - (v[2] * Math.cos(Pitch) + Y1 * Math.sin(Pitch)) * U]
  }
  const O: Vec = [0, 0, 0]

  const arrow = (key: string, from: Vec, to0: Vec, color: string, width = 2.5, dash?: string, opacity = 1, grow = false) => {
    const to = grow ? add(from, scale(add(to0, scale(from, -1)), GrowT)) : to0
    const [x1, y1] = toS(from)
    const [x2, y2] = toS(to)
    const Len = Math.hypot(x2 - x1, y2 - y1)
    if (Len < 2) return null
    const [ux, uy] = [(x2 - x1) / Len, (y2 - y1) / Len]
    const Hd = Math.min(9, Len / 2)
    return (
      <g key={key} style={{ opacity, transition: Fade }}>
        <line x1={x1} y1={y1} x2={x2 - ux * Hd * 0.8} y2={y2 - uy * Hd * 0.8} stroke={color} strokeWidth={width} strokeDasharray={dash} />
        <polygon points={`${x2},${y2} ${x2 - ux * Hd - uy * Hd * 0.5},${y2 - uy * Hd + ux * Hd * 0.5} ${x2 - ux * Hd + uy * Hd * 0.5},${y2 - uy * Hd - ux * Hd * 0.5}`} fill={color} />
      </g>
    )
  }
  const label = (key: string, at: Vec, text: string, color: string, grow = false) => {
    const [x, y] = toS(at)
    return <text key={key} x={x + 7} y={y - 7} fill={color} fontSize={13} opacity={grow ? GrowT : 1}>{text}</text>
  }

  const Shapes: ReactNode[] = []
  // span{r₁, r₂} 평면
  if (G.q.length >= 2 && S.kind !== 'start' && !(S.kind === 'r' && S.j === 0)) {
    const E = Max * 1.1
    const Corners = [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1],
    ].map(([s1, s2]) => toS(add(scale(G.q[0], s1 * E), scale(G.q[1], s2 * E))))
    Shapes.push(<polygon key="plane" points={Corners.map((c) => c.join(',')).join(' ')} fill={Primary} fillOpacity={0.08} stroke={Line} />)
  }
  ;(['x', 'y', 'z'] as const).forEach((n, i) => {
    const E = [0, 0, 0]
    E[i] = Max * 1.15
    Shapes.push(arrow(`ax${n}`, O, E, Line, 1))
    Shapes.push(label(`axl${n}`, E, n, Dim))
  })

  let Caption: string[] = []
  if (S.kind === 'start') {
    As.forEach((a, j) => {
      Shapes.push(arrow(`a${j}`, O, a, Fg, 2.5, undefined, 1, true))
      Shapes.push(label(`al${j}`, a, `${Lab.a}${sub(j)}`, Fg, true))
    })
    Caption = As.map((a, j) => `${Lab.a}${sub(j)} = ${fmtVec(a)}`)
  } else if (S.kind === 'r') {
    const j = S.j
    As.forEach((a, i) => {
      if (i !== j) Shapes.push(arrow(`a${i}`, O, a, Fg, 1.5, undefined, 0.3))
    })
    G.r.slice(0, j).forEach((r, i) => {
      Shapes.push(arrow(`r${i}`, O, r, Primary))
      Shapes.push(label(`rl${i}`, r, `${Lab.r}${sub(i)}`, Primary))
    })
    const Projs = G.projs[j]
    Projs.forEach((p, i) => {
      Shapes.push(arrow(`p${i}`, O, p, NavyPoint, 2, '5 4', 1, true))
    })
    const Sum = Projs.reduce((acc, p) => add(acc, p), O)
    Shapes.push(arrow(`aj`, O, As[j], Fg))
    // r₁ = a₁ 이면 끝점이 겹치므로 이름을 한 번만 쓴다
    if (j > 0) Shapes.push(label(`ajl`, As[j], `${Lab.a}${sub(j)}`, Fg))
    if (j > 0) Shapes.push(arrow(`sub`, Sum, As[j], Accent, 2, '3 3', 0.8, true))
    Shapes.push(arrow(`rj`, O, G.r[j], Accent, 3, undefined, 1, true))
    Shapes.push(label(`rjl`, G.r[j], j > 0 ? `${Lab.r}${sub(j)}` : `${Lab.r}${sub(j)} = ${Lab.a}${sub(j)}`, Accent, true))
    const Terms = Projs.map((_, i) => ` − (${Lab.r}${sub(i)} · ${Lab.a}${sub(j)} / ${Lab.r}${sub(i)} · ${Lab.r}${sub(i)}) ${Lab.r}${sub(i)}`).join('')
    Caption = [`${Lab.r}${sub(j)} = ${Lab.a}${sub(j)}${Terms} = ${fmtVec(G.r[j])}`]
    if (j > 0) Caption.push(`${Lab.proj} : ${Projs.map((p, i) => `${Lab.r}${sub(i)} → ${fmtVec(p)}`).join(', ')}`)
  } else {
    G.r.forEach((r, i) => Shapes.push(arrow(`r${i}`, O, r, Primary, 1.5, undefined, 0.35)))
    G.q.forEach((q, i) => {
      // r 에서 길이 1 로 줄어든다
      const Q = add(G.r[i], scale(add(q, scale(G.r[i], -1)), GrowT))
      Shapes.push(arrow(`q${i}`, O, Q, Accent, 3))
      Shapes.push(label(`ql${i}`, Q, `${Lab.q}${sub(i)}`, Accent, true))
    })
    Caption = G.q.map((q, i) => `${Lab.q}${sub(i)} = ${Lab.r}${sub(i)} / ‖${Lab.r}${sub(i)}‖ = ${fmtVec(q)}`)
  }

  const onDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragX(e.clientX)
  }
  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (DragX === null) return
    setYaw((YawDeg - (e.clientX - DragX) * 0.6 + 360) % 360)
    setDragX(e.clientX)
  }
  const onUp = () => setDragX(null)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, padding: 8, boxSizing: 'border-box' }}>
      <svg viewBox={`0 0 ${View} ${View}`} role="img" aria-label={Caption.join(' · ')} style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'pan-y', cursor: DragX === null ? 'grab' : 'grabbing' }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {Shapes}
      </svg>
      <div style={{ fontSize: 13, lineHeight: 1.7, padding: '4px 8px 0', color: Fg, minHeight: 44 }}>
        {Caption.map((c, i) => (
          <div key={i} style={{ color: i === 0 ? Fg : NavyText }}>{c}</div>
        ))}
      </div>
      <StepControls k={k} last={Scenes.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
