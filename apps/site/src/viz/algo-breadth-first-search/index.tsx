// 너비 우선 탐색 : 큐에서 정점을 하나씩 꺼내며 처음 만난 이웃을 거리 +1 로 넣는다 (2026-12-02 승인 시안을 옮김)
import { useMemo } from 'react'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { caption, frames, type Frame } from './bfs'

// 정점 좌표 (viewBox 680 x 400) · 간선 · 시작 정점
const Pos: [number, number][] = [[90, 200], [220, 100], [220, 300], [350, 50], [350, 200], [350, 350], [480, 110], [480, 290], [600, 200]]
const Edges: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 8], [7, 8]]
const Start = 0
const W = 680
const H = 400
const R = 22
// 큐 칸 크기 · 칸 사이 간격 (px)
const Slot = 36
const Chip = 30
// 한 단계 기본 시간 · 끝 장면 시간 (ms)
const StepMs = 1100
const HoldMs = 1800

// 알고리즘 방 색 (승인 시안) : 큐 · 현재 정점과 처리 끝은 config 로 조절
const Panel = '#1e1e1e'
const Bar = '#1b1b1b'
const Border = '#2e2e2e'
const Divider = '#2a2a2a'
const Fg = '#e6e6e5'
const Muted = '#9b9b93'
const Faint = '#8f8f87'
const Ink = '#191919'
const Idle = { fill: '#232323', stroke: '#3a3a3a', text: Faint }
const QueueText = '#f5c7ad'
const CurStroke = '#f08a52'
const DoneFill = '#2c3550'
const EdgeIdle = '#2e2e2e'
const ChipIdle = { bg: '#262626', border: '#3a3a3a' }

// 색 : 0.5s · 크기 : 0.55s 튀는 곡선 · 큐 칸 0.55s · 새 간선 0.6s · 파동 1.1s
const Css = `
.bfs-node,.bfs-edge{transition:fill .5s cubic-bezier(.65,0,.35,1),stroke .5s cubic-bezier(.65,0,.35,1),stroke-width .5s cubic-bezier(.65,0,.35,1),transform .55s cubic-bezier(.34,1.56,.64,1);transform-box:fill-box;transform-origin:center}
.bfs-label{transition:fill .5s cubic-bezier(.65,0,.35,1)}
.bfs-dist{transition:opacity .4s cubic-bezier(.65,0,.35,1),transform .5s cubic-bezier(.22,1,.36,1)}
.bfs-q{transition:transform .55s cubic-bezier(.65,0,.35,1),opacity .35s cubic-bezier(.65,0,.35,1),background .4s ease,border-color .4s ease,color .4s ease}
.bfs-draw{animation:bfs-draw .6s cubic-bezier(.65,0,.35,1) both}
@keyframes bfs-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.bfs-ring{animation:bfs-ring 1.1s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes bfs-ring{from{opacity:.7;transform:scale(1)}to{opacity:0;transform:scale(1.7)}}
@media (prefers-reduced-motion:reduce){.bfs-node,.bfs-edge,.bfs-label,.bfs-q,.bfs-dist{transition:none}.bfs-ring{animation:none;opacity:0}.bfs-draw{animation:none}}
`

type Labels = { queue: string; empty: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { queue: L.queue ?? '', empty: L.empty ?? '' }
}

const Hex = /^#[0-9a-fA-F]{6}$/
const color = (v: unknown, fallback: string) => (typeof v === 'string' && Hex.test(v) ? v : fallback)
const rgba = (hex: string, a: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')}, ${a})`

export default function BreadthFirstSearch({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Current = color(values.current, '#d45e20')
  const Done = color(values.done, '#5e7ce2')
  const InQueue = rgba(Current, 0.2)
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<Frame[]>(() => frames(Pos, Edges, Start), [])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Frames.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const F = Frames[k]
  const Queued = new Set(F.queue)
  const Finished = new Set(F.popped)

  const node = (i: number) => {
    const Seen = F.dist[i] >= 0
    const Cur = F.cur === i
    let s = Idle
    if (Finished.has(i)) s = { fill: DoneFill, stroke: Done, text: Fg }
    if (Queued.has(i)) s = { fill: InQueue, stroke: Current, text: QueueText }
    if (Cur) s = { fill: Current, stroke: CurStroke, text: Ink }
    if (F.end) s = { fill: DoneFill, stroke: Done, text: Fg }
    return { ...s, Seen, Cur, scale: Cur ? 1.14 : Seen || F.end ? 1 : 0.88 }
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', background: Panel, border: `1px solid ${Border}`, borderRadius: 10, overflow: 'hidden', color: Fg }}>
      <style>{Css}</style>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="너비 우선 탐색 진행 그림" style={{ display: 'block', width: '100%', height: 'auto', flex: '1 1 auto', minHeight: 160 }}>
        {Edges.map(([a, b]) => {
          const Tree = F.parent[a] === b || F.parent[b] === a
          const Fresh = F.cur >= 0 && ((a === F.cur && F.pushed.includes(b)) || (b === F.cur && F.pushed.includes(a)))
          // 새 간선은 꺼낸 정점에서 이웃 쪽으로 그린다
          const From = a === F.cur ? a : b
          const To = From === a ? b : a
          return (
            <g key={`e${a}-${b}`}>
              <line className="bfs-edge" x1={Pos[a][0]} y1={Pos[a][1]} x2={Pos[b][0]} y2={Pos[b][1]} style={{ stroke: Fresh ? EdgeIdle : Tree ? Done : EdgeIdle, strokeWidth: Tree && !Fresh ? 3 : 2, strokeLinecap: 'round' }} />
              {Fresh && (
                <line key={`d${k}`} className="bfs-draw" pathLength={1} x1={Pos[From][0]} y1={Pos[From][1]} x2={Pos[To][0]} y2={Pos[To][1]} style={{ stroke: CurStroke, strokeWidth: 3, strokeLinecap: 'butt', strokeDasharray: 1 }} />
              )}
            </g>
          )
        })}
        {Pos.map(([x, y], i) => {
          const N = node(i)
          return (
            <g key={`n${i}`}>
              {N.Cur && !Reduced && <circle key={`r${k}`} className="bfs-ring" cx={x} cy={y} r={R} style={{ fill: 'none', stroke: CurStroke, strokeWidth: 2 }} />}
              <circle className="bfs-node" cx={x} cy={y} r={R} style={{ fill: N.fill, stroke: N.stroke, strokeWidth: 2, transform: `scale(${N.scale})` }} />
              <text className="bfs-label" x={x} y={y + 5} textAnchor="middle" style={{ fill: N.text, fontSize: 15, fontWeight: 800, pointerEvents: 'none' }}>
                {i}
              </text>
              <text className="bfs-dist" x={x} y={y + 40} textAnchor="middle" style={{ fill: Muted, fontSize: 11, transform: `translateY(${N.Seen ? 0 : -6}px)`, opacity: N.Seen ? 1 : 0 }}>
                {N.Seen ? `d = ${F.dist[i]}` : ''}
              </text>
            </g>
          )
        })}
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 'none', padding: '12px 18px', borderTop: `1px solid ${Divider}` }}>
        <span style={{ flex: 'none', minWidth: 28, fontSize: 12, color: Muted }}>{Lab.queue}</span>
        {/* 큐가 길어도 칸을 넘치지 않게 오른쪽을 자른다 (꺼낸 칸은 왼쪽 라벨 쪽으로 빠지며 사라진다) */}
        <div style={{ position: 'relative', flex: 1, minWidth: 0, height: Chip, clipPath: `inset(-4px 0 -4px -${Slot + 4}px)` }}>
          {Pos.map((_, id) => {
            const At = F.queue.indexOf(id)
            const Was = Finished.has(id) || F.cur === id
            // 큐 안이면 자리, 꺼냈으면 왼쪽으로 빠지고, 아직이면 오른쪽 끝 뒤에서 기다린다
            const X = At >= 0 ? At * Slot : Was ? -Slot : F.queue.length * Slot + 12
            const On = At >= 0
            const Fresh = F.pushed.includes(id)
            return (
              <span
                key={`q${id}`}
                className="bfs-q"
                aria-hidden={On ? undefined : true}
                style={{ position: 'absolute', left: 0, top: 0, width: Chip, height: Chip, boxSizing: 'border-box', borderRadius: 6, display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 800, transform: `translateX(${X}px)${On ? '' : ' scale(0.8)'}`, opacity: On ? 1 : 0, border: `1px solid ${Fresh ? Current : ChipIdle.border}`, background: Fresh ? InQueue : ChipIdle.bg, color: Fresh ? QueueText : Fg }}
              >
                {id}
              </span>
            )
          })}
          {F.queue.length === 0 && <span style={{ position: 'absolute', left: 0, top: 7, fontSize: 12, color: Faint }}>{Lab.empty}</span>}
        </div>
      </div>
      <div style={{ flex: 'none', padding: '12px 18px 4px', borderTop: `1px solid ${Divider}`, background: Bar }}>
        {/* 자동 재생 중에는 단계마다 읽지 않는다 */}
        <p aria-live={Steps.playing ? 'off' : 'polite'} style={{ margin: 0, minHeight: '3em', fontSize: 13.5, lineHeight: 1.5 }}>
          {caption(F, k)}
        </p>
        <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Done} />
      </div>
    </div>
  )
}
