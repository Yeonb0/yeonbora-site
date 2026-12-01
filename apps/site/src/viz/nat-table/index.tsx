// NAT : packet 이 router 를 지나며 주소가 바뀌고 NAT table 에 줄이 생기는 흐름
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { fmt, natFrames, type NatFrame, type Where } from './nat'

const StepMs = 1300
const HoldMs = 2400
const W = 520
const Mono = 'ui-monospace, monospace'
const NodeW = 142
const NodeH = 70
const ChipW = 196
const ChipH = 44

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyText: NavyText } = Role

const Cx: Record<Where, number> = { host: 110, router: 260, server: 410 }

const readText = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})

// 장면 설명 한 줄
function describe(k: number, F: NatFrame, L: Record<string, string>, wan: string): string {
  switch (k) {
    case 0:
      return `1. ${L.host} 가 ${L.server} 로 packet 전달`
    case 1:
      return '2. router 가 private 주소 ↔ 생성 port 를 table 에 기록'
    case 2:
      return `2. public IP + 생성 port (${wan}) 로 전송`
    case 3:
      return `3. ${L.server} 가 받은 주소 (${wan}) 로 재전송`
    case 4:
      return `4. router 가 port (${F.header.dst.port}) 확인 → 대상 host 판별`
    default:
      return `4. ${L.host} 에 전달`
  }
}

export default function NatTable({ values }: VizProps) {
  const A = readText(values.addr)
  const L = readText(values.labels)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Reduced = useReducedMotion()

  const Host = { ip: A.hostIp ?? '10.0.0.1', port: Number(A.hostPort) || 3345 }
  const Server = { ip: A.serverIp ?? '128.119.40.186', port: Number(A.serverPort) || 80 }
  const PublicIp = A.publicIp ?? '138.76.29.7'
  const PublicPort = Number(A.publicPort) || 5001
  const Frames = useMemo(() => natFrames({ host: Host, server: Server, publicIp: PublicIp, publicPort: PublicPort }), [Host.ip, Host.port, Server.ip, Server.port, PublicIp, PublicPort])

  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Frames.length - 1)
  const F = Frames[k]

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  const Wan = `${PublicIp}:${PublicPort}`

  const NodeY = 10
  const ChipY = NodeY + NodeH + 22
  const TableY = ChipY + ChipH + 26
  const RowH = 30
  const TableH = 24 + RowH
  const TextY = TableY + TableH + 30
  const H = TextY + 18
  const TableW = 300
  const TableX = Cx.router - TableW / 2
  const Entry = F.table[0]

  const nodes: { at: Where; name: string; lines: string[] }[] = [
    { at: 'host', name: L.host ?? 'Host', lines: [Host.ip] },
    { at: 'router', name: L.router ?? 'NAT router', lines: [`${L.outside ?? '외부'} ${PublicIp}`, `${L.inside ?? '내부'} ${A.routerIn ?? '10.0.0.4'}`] },
    { at: 'server', name: L.server ?? '공인 server', lines: [Server.ip] },
  ]

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`NAT. ${describe(k, F, L, Wan)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 연결선 */}
        <line x1={Cx.host + NodeW / 2} y1={NodeY + NodeH / 2} x2={Cx.router - NodeW / 2} y2={NodeY + NodeH / 2} stroke={Line} strokeWidth={2} />
        <line x1={Cx.router + NodeW / 2} y1={NodeY + NodeH / 2} x2={Cx.server - NodeW / 2} y2={NodeY + NodeH / 2} stroke={Line} strokeWidth={2} />

        {/* host · router · server 상자 : packet 이 있는 곳이 밝다 */}
        {nodes.map((n) => {
          const On = F.at === n.at
          return (
            <g key={n.at}>
              <rect x={Cx[n.at] - NodeW / 2} y={NodeY} width={NodeW} height={NodeH} rx={8} strokeWidth={On ? 2.5 : 1.5} style={{ fill: Bg, stroke: On ? NavyText : Primary, transition: T }} />
              <text x={Cx[n.at]} y={NodeY + 22} fill={Fg} fontSize={14} textAnchor="middle">
                {n.name}
              </text>
              {n.lines.map((s, i) => (
                <text key={s} x={Cx[n.at]} y={NodeY + 42 + i * 18} fill={Dim} fontSize={14} fontFamily={Mono} textAnchor="middle">
                  {s}
                </text>
              ))}
            </g>
          )
        })}

        {/* packet : header 의 src · dst, 바뀐 칸은 노랑 */}
        <g style={{ transform: `translate(${Cx[F.at] - ChipW / 2}px, ${ChipY}px)`, transition: T }}>
          <rect x={0} y={0} width={ChipW} height={ChipH} rx={8} strokeWidth={1.5} style={{ fill: Deep, stroke: Primary }} />
          <g key={`${fmt(F.header.src)}>${fmt(F.header.dst)}`} className={FadeInClass}>
            <text x={10} y={18} fontSize={14} fontFamily={Mono} dominantBaseline="middle">
              <tspan fill={Dim}>src </tspan>
              <tspan fill={F.hl === 'src' ? Point : Fg}>{fmt(F.header.src)}</tspan>
            </text>
            <text x={10} y={35} fontSize={14} fontFamily={Mono} dominantBaseline="middle">
              <tspan fill={Dim}>dst </tspan>
              <tspan fill={F.hl === 'dst' ? Point : Fg}>{fmt(F.header.dst)}</tspan>
            </text>
          </g>
        </g>

        {/* NAT table */}
        <text x={TableX} y={TableY - 8} fill={Dim} fontSize={14}>
          {L.table ?? 'NAT table'}
        </text>
        <rect x={TableX} y={TableY} width={TableW} height={TableH} rx={6} fill="none" stroke={Line} strokeWidth={1.5} />
        {/* 비어 있으면 세로선은 머리줄까지만 : '비어 있음' 글자를 가르지 않게 */}
        <line x1={TableX + TableW / 2} y1={TableY} x2={TableX + TableW / 2} y2={Entry ? TableY + TableH : TableY + 24} stroke={Line} />
        <line x1={TableX} y1={TableY + 24} x2={TableX + TableW} y2={TableY + 24} stroke={Line} />
        <text x={TableX + TableW / 4} y={TableY + 13} fill={Dim} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          LAN
        </text>
        <text x={TableX + (TableW * 3) / 4} y={TableY + 13} fill={Dim} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          WAN
        </text>
        {Entry ? (
          <g key="row" className={FadeInClass}>
            <rect x={TableX + 1} y={TableY + 25} width={TableW - 2} height={RowH - 2} rx={4} style={{ fill: F.row ? Deep : 'transparent', stroke: F.row ? Point : 'transparent', transition: T }} strokeWidth={1.5} />
            <text x={TableX + TableW / 4} y={TableY + 24 + RowH / 2} fill={Fg} fontSize={14} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
              {fmt(Entry.lan)}
            </text>
            <text x={TableX + (TableW * 3) / 4} y={TableY + 24 + RowH / 2} fill={Fg} fontSize={14} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
              {fmt(Entry.wan)}
            </text>
          </g>
        ) : (
          <text x={TableX + TableW / 2} y={TableY + 24 + RowH / 2} fill={Dim} fontSize={14} textAnchor="middle" dominantBaseline="middle">
            {L.empty ?? '비어 있음'}
          </text>
        )}

        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={TextY} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {describe(k, F, L, Wan)}
        </text>
      </svg>
      <StepControls k={k} last={Frames.length - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
