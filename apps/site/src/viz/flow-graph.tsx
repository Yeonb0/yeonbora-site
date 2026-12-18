// 흐름도 엔진 : 상자 (node) 와 화살표 (edge) 를 놓고, 장면마다 지나는 상자 · 화살표를 밝힌다
// 전체 흐름은 처음부터 흐리게 보이고, 지금 장면의 화살표는 앞으로 뻗어 나가며 (차례대로) 강조된다
// 지난 장면에서 지난 길은 주 색으로 남는다 (clear 로 지울 수 있음). 아래 목록은 장면 설명, 지금 줄만 진하게
// viz 폴더에는 상자 · 화살표 · 장면을 적은 graph.ts 와 한 줄짜리 index.tsx 만 둔다 (예 : se-change-control)
import { useId } from 'react'
import { tween, tweenMs } from './motion'
import { Role } from './palette'
import { StepControls } from './StepControls'
import { useSteps } from './steps'
import type { VizProps } from './types'
import { useReducedMotion } from './useReducedMotion'

export interface FlowNode {
  id: string
  // 가운데 자리
  x: number
  y: number
  // 줄바꿈은 \n
  label: string
  w?: number
  h?: number
  // 상자 아래 작은 글씨
  tag?: string
  // 자료 (기록 · 저장소) 는 둥근 상자 대신 양 끝이 둥근 모양
  kind?: 'step' | 'data' | 'actor'
}

export interface FlowEdge {
  id: string
  from: string
  to: string
  // 곧은 선 대신 휘는 정도 (화살표 진행 방향의 왼쪽이 +)
  bend?: number
  // 두 상자의 같은 변 (위 · 아래) 가운데끼리 잇는 활 (bend 는 활 높이)
  side?: 'top' | 'bottom'
  // 거쳐 가는 점 (꺾은 선)
  via?: [number, number][]
  label?: string
  // 글씨 자리 옮김 (없으면 세로 선은 오른쪽, 나머지는 위)
  labelAt?: [number, number]
  dashed?: boolean
  // 양쪽 화살표
  both?: boolean
}

export interface FlowScene {
  note: string
  // 이 장면에서 밝힐 상자 · 화살표 id (화살표는 적은 차례대로 뻗는다)
  on: string[]
  // 이 장면부터 지난 길에서 지울 id
  clear?: string[]
  // 노랑으로 가장 강조할 상자 (없으면 on 의 마지막 상자)
  focus?: string
}

export interface FlowGraph {
  w: number
  h: number
  nodes: FlowNode[]
  edges: FlowEdge[]
  scenes: FlowScene[]
}

const StepMs = 2600
const HoldMs = 3200
const BoxW = 120
const BoxH = 36

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primarySoft: Soft, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

type Pt = [number, number]

const size = (n: FlowNode): Pt => [n.w ?? BoxW, n.h ?? BoxH]

// 상자 가운데에서 dir 쪽으로 나간 직선이 상자 테두리와 만나는 점
function exitPoint(n: FlowNode, toward: Pt, pad = 3): Pt {
  const [W, H] = size(n)
  const Dx = toward[0] - n.x
  const Dy = toward[1] - n.y
  if (Dx === 0 && Dy === 0) return [n.x, n.y]
  const T = Math.min(Dx === 0 ? Infinity : (W / 2 + pad) / Math.abs(Dx), Dy === 0 ? Infinity : (H / 2 + pad) / Math.abs(Dy))
  return [n.x + Dx * T, n.y + Dy * T]
}

export function edgePath(e: FlowEdge, byId: Map<string, FlowNode>): { d: string; mid: Pt } {
  const A = byId.get(e.from)
  const B = byId.get(e.to)
  if (!A || !B) throw new Error(`없는 상자 : ${e.from} → ${e.to}`)
  if (e.side) {
    const Sg = e.side === 'top' ? -1 : 1
    const Ay = A.y + Sg * (size(A)[1] / 2 + 3)
    const By = B.y + Sg * (size(B)[1] / 2 + 3)
    const Cy = Math.min(Ay, By) * (Sg < 0 ? 1 : 0) + Math.max(Ay, By) * (Sg > 0 ? 1 : 0) + Sg * (e.bend ?? 30) * 2
    const Cx = (A.x + B.x) / 2
    const Mid: Pt = [(A.x + 2 * Cx + B.x) / 4, (Ay + 2 * Cy + By) / 4]
    return { d: `M${A.x.toFixed(1)} ${Ay.toFixed(1)}Q${Cx.toFixed(1)} ${Cy.toFixed(1)} ${B.x.toFixed(1)} ${By.toFixed(1)}`, mid: Mid }
  }
  if (e.via?.length) {
    const First = e.via[0]
    const Last = e.via[e.via.length - 1]
    // 꺾은 선 : 첫 · 끝 구간은 상자와 거쳐 가는 점을 곧게 잇는다
    const S = exitPoint(A, First)
    const T = exitPoint(B, Last)
    const Pts = [S, ...e.via, T]
    const M = Pts[Math.floor(Pts.length / 2)]
    return { d: `M${Pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`, mid: M }
  }
  const Bend = e.bend ?? 0
  const Mx = (A.x + B.x) / 2
  const My = (A.y + B.y) / 2
  const Len = Math.hypot(B.x - A.x, B.y - A.y) || 1
  // 진행 방향의 왼쪽 수직
  const Nx = (B.y - A.y) / Len
  const Ny = -(B.x - A.x) / Len
  const C: Pt = [Mx + Nx * Bend, My + Ny * Bend]
  const S = exitPoint(A, Bend ? C : [B.x, B.y])
  const T = exitPoint(B, Bend ? C : [A.x, A.y])
  if (!Bend) return { d: `M${S[0].toFixed(1)} ${S[1].toFixed(1)}L${T[0].toFixed(1)} ${T[1].toFixed(1)}`, mid: [(S[0] + T[0]) / 2, (S[1] + T[1]) / 2] }
  const Mid: Pt = [(S[0] + 2 * C[0] + T[0]) / 4, (S[1] + 2 * C[1] + T[1]) / 4]
  return { d: `M${S[0].toFixed(1)} ${S[1].toFixed(1)}Q${C[0].toFixed(1)} ${C[1].toFixed(1)} ${T[0].toFixed(1)} ${T[1].toFixed(1)}`, mid: Mid }
}

// 장면마다 지난 길 (그 장면 전까지 밝혀진 id, clear 반영)
export function visitedBefore(scenes: FlowScene[]): Set<string>[] {
  const Out: Set<string>[] = []
  const Acc = new Set<string>()
  scenes.forEach((s) => {
    for (const id of s.clear ?? []) Acc.delete(id)
    Out.push(new Set(Acc))
    for (const id of s.on) Acc.add(id)
  })
  return Out
}

const Markers = [
  ['idle', Line],
  ['done', Soft],
  ['on', Point],
] as const

function lines(label: string) {
  return label.split('\n')
}

export function FlowGraphViz({ graph, values }: { graph: FlowGraph } & VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const Scenes = graph.scenes
  const St = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(St.k, Scenes.length - 1)
  const Ms = tweenMs(StepMs, Speed)
  const ById = new Map(graph.nodes.map((n) => [n.id, n]))
  const Visited = visitedBefore(Scenes)[k]
  const Scene = Scenes[k]
  const On = new Set(Scene.on)
  const EdgeOn = Scene.on.filter((id) => graph.edges.some((e) => e.id === id))
  const Focus = Scene.focus ?? [...Scene.on].reverse().find((id) => ById.has(id))
  // 장면 안에서 화살표가 차례로 뻗는 시간
  const Each = EdgeOn.length ? (Ms * 1.4) / EdgeOn.length : 0
  // 한 글에 흐름도가 여럿이어도 화살표 머리 id 가 겹치지 않게
  const Uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${graph.w} ${graph.h}`} role="img" aria-label={`${k + 1}. ${Scene.note}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          {Markers.map(([Name, C]) => (
            <marker key={Name} id={`fg-${Uid}-${Name}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={9} markerHeight={9} markerUnits="userSpaceOnUse" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill={C} />
            </marker>
          ))}
        </defs>
        {graph.edges.map((e) => {
          const { d, mid } = edgePath(e, ById)
          const IsOn = On.has(e.id)
          const Done = !IsOn && Visited.has(e.id)
          const Order = EdgeOn.indexOf(e.id)
          const State = IsOn ? 'on' : Done ? 'done' : 'idle'
          const Mk = `url(#fg-${Uid}-${State})`
          const A = ById.get(e.from)!
          const B = ById.get(e.to)!
          const Vertical = Math.abs(B.x - A.x) < 4 && !e.bend && !e.side
          const Off = e.labelAt ?? (Vertical ? [8, 0] : [0, -9])
          return (
            <g key={e.id}>
              {/* 바탕 길 : 늘 흐리게 */}
              <path d={d} fill="none" stroke={Line} strokeWidth={1.4} strokeDasharray={e.dashed ? '4 4' : undefined} markerEnd={`url(#fg-${Uid}-idle)`} markerStart={e.both ? `url(#fg-${Uid}-idle)` : undefined} />
              {/* 밝힌 길 : 앞으로 뻗어 나간다 */}
              <path
                d={d}
                fill="none"
                pathLength={1}
                stroke={IsOn ? Point : Soft}
                strokeWidth={IsOn ? 2.4 : 1.8}
                strokeDasharray="1 1"
                strokeDashoffset={IsOn || Done ? 0 : 1}
                markerEnd={IsOn || Done ? Mk : undefined}
                markerStart={e.both && (IsOn || Done) ? Mk : undefined}
                style={{
                  transition: Reduced ? 'none' : `stroke-dashoffset ${IsOn ? Each : Ms * 0.5}ms ease-out ${IsOn ? Order * Each : 0}ms, stroke ${Ms}ms`,
                }}
              />
              {e.label && (
                <text x={mid[0] + Off[0]} y={mid[1] + Off[1]} fill={IsOn ? Point : Done ? Fg : Dim} fontSize={12} textAnchor={Vertical && !e.labelAt ? 'start' : 'middle'} dominantBaseline="middle" style={{ transition: tween(Reduced, Ms, ['fill']) }}>
                  {e.label}
                </text>
              )}
            </g>
          )
        })}
        {graph.nodes.map((n) => {
          const [W, H] = size(n)
          const IsFocus = n.id === Focus
          const IsOn = On.has(n.id)
          const Done = Visited.has(n.id)
          const Fill = IsFocus ? Point : IsOn ? Primary : Bg
          const Stroke = IsFocus ? Point : IsOn ? Primary : Done ? Soft : Dim
          const Text = IsFocus || IsOn ? OnPoint : Done ? Fg : Dim
          const L = lines(n.label)
          const Rx = n.kind === 'data' ? H / 2 : n.kind === 'actor' ? 4 : 7
          return (
            <g key={n.id}>
              <rect
                x={n.x - W / 2}
                y={n.y - H / 2}
                width={W}
                height={H}
                rx={Rx}
                fill={Fill}
                stroke={Stroke}
                strokeWidth={1.6}
                strokeDasharray={n.kind === 'actor' ? '5 3' : undefined}
                style={{ transition: tween(Reduced, Ms, ['fill', 'stroke']) }}
              />
              <text x={n.x} y={n.y - ((L.length - 1) * 15) / 2} fill={Text} fontSize={13} fontWeight={IsFocus ? 600 : 400} textAnchor="middle" dominantBaseline="middle" style={{ transition: tween(Reduced, Ms, ['fill']) }}>
                {L.map((t, i) => (
                  <tspan key={i} x={n.x} dy={i === 0 ? 0 : 15}>
                    {t}
                  </tspan>
                ))}
              </text>
              {n.tag && (
                <text x={n.x} y={n.y + H / 2 + 14} fill={IsOn || Done ? NavyText : Dim} fontSize={11.5} textAnchor="middle" style={{ transition: tween(Reduced, Ms, ['fill']) }}>
                  {n.tag}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <ol style={{ margin: '6px 16px 0', paddingLeft: '1.8em', fontSize: 14, lineHeight: 1.6 }}>
        {Scenes.map((s, i) => (
          <li key={i} aria-current={i === k ? 'step' : undefined} style={{ color: i === k ? Fg : Dim, fontWeight: i === k ? 600 : 400, transition: Reduced ? 'none' : `color ${Ms}ms` }}>
            {s.note}
          </li>
        ))}
      </ol>
      <StepControls k={k} last={Scenes.length - 1} playing={St.playing} dispatch={St.dispatch} accent={Primary} />
    </div>
  )
}
