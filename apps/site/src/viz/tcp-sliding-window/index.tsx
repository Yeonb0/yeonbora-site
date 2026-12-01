// TCP send window : byte 띠 위의 LastByteAcked · LastByteSent · LastByteWritten 을 쓰기 / 보내기 / ACK 버튼으로 움직인다
import { useEffect, useState } from 'react'
import { fadeInCss, tween } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { ack, cellState, holds, initial, send, write, type CellState, type WindowState } from './window'

const W = 480
const Pad = 16
const StripY = 70
const CellH = 36
const RowGap = 22
const Mono = 'ui-monospace, monospace'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = Record<'acked' | 'sent' | 'written' | 'window' | 'cellAcked' | 'cellSent' | 'cellReady' | 'write' | 'send' | 'ack' | 'reset' | 'hint', string>
const LabelDefaults: Labels = {
  acked: 'LastByteAcked',
  sent: 'LastByteSent',
  written: 'LastByteWritten',
  window: 'send window',
  cellAcked: 'ACK 받음',
  cellSent: '보냄 · ACK 아직',
  cellReady: '준비됨 · 아직 안 보냄',
  write: '쓰기',
  send: '보내기',
  ack: 'ACK',
  reset: '처음으로',
  hint: '버튼을 눌러 포인터를 움직여 보세요',
}

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { ...LabelDefaults, ...Object.fromEntries(Object.entries(L).filter(([, x]) => typeof x === 'string')) }
}

type Ptr = 'acked' | 'sent' | 'written'
// 포인터 색 : 가장 최근에 움직인 것만 포인트 노랑
const PtrColor: Record<Ptr, string> = { acked: Primary, sent: NavyText, written: Fg }

// 장면 설명 (노트의 뜻 그대로)
function describe(S: WindowState, Last: Ptr | null): string {
  switch (Last) {
    case 'written':
      return `LastByteWritten = ${S.written} : application 이 준비한 byte`
    case 'sent':
      return `LastByteSent = ${S.sent} : 보냄 (ACK 는 아직)`
    case 'acked':
      return `LastByteAcked = ${S.acked} : ACK 받은 만큼 window 가 slide`
    default:
      return ''
  }
}

const CellStyle: Record<CellState, { fill: string; stroke: string; text: string; dash?: string }> = {
  acked: { fill: Deep, stroke: Deep, text: Fg },
  sent: { fill: Navy, stroke: NavyText, text: Fg },
  ready: { fill: 'transparent', stroke: Primary, text: Fg, dash: '4 3' },
  empty: { fill: 'transparent', stroke: Line, text: Dim },
}

export default function TcpSlidingWindow({ values }: VizProps) {
  const Total = Math.round(Number(values.bytes) || 16)
  const Chunk = Math.max(1, Math.round(Number(values.chunk) || 2))
  const A0 = Math.round(Number(values.acked ?? 2))
  const S0 = Math.round(Number(values.sent ?? 5))
  const W0 = Math.round(Number(values.written ?? 9))
  const Size = Number(values.size) || 480
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const [S, setS] = useState<WindowState>(() => initial({ acked: A0, sent: S0, written: W0 }, Total))
  const [Last, setLast] = useState<Ptr | null>(null)
  useEffect(() => {
    setS(initial({ acked: A0, sent: S0, written: W0 }, Total))
    setLast(null)
  }, [Total, A0, S0, W0])

  const Tr = tween(Reduced, 360, ['transform', 'fill', 'stroke', 'opacity'])
  const CellW = (W - Pad * 2) / Total
  const bx = (n: number) => Pad + n * CellW
  const StripBottom = StripY + CellH
  const Row = [StripBottom + 24, StripBottom + 24 + RowGap, StripBottom + 24 + RowGap * 2]
  const IneqY = Row[2] + 32
  const LegendY = IneqY + 30
  const CapY = LegendY + 32
  const H = CapY + 14

  const Ptrs: { id: Ptr; n: number; row: number }[] = [
    { id: 'acked', n: S.acked, row: 0 },
    { id: 'sent', n: S.sent, row: 1 },
    { id: 'written', n: S.written, row: 2 },
  ]
  const colorOf = (id: Ptr) => (Last === id ? Point : PtrColor[id])

  const WinX1 = bx(S.acked)
  const WinW = bx(S.written) - bx(S.acked)
  const Can = { write: S.written < Total, send: S.sent < S.written, ack: S.acked < S.sent }
  const act = (id: Ptr) => {
    setLast(id)
    setS((p) => (id === 'written' ? write(p, Chunk, Total) : id === 'sent' ? send(p, Chunk) : ack(p, Chunk)))
  }
  const Btns: { id: Ptr; text: string; on: boolean }[] = [
    { id: 'written', text: `${Lab.write} +${Chunk}`, on: Can.write },
    { id: 'sent', text: `${Lab.send} +${Chunk}`, on: Can.send },
    { id: 'acked', text: `${Lab.ack} +${Chunk}`, on: Can.ack },
  ]
  const Caption = describe(S, Last) || Lab.hint

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 10 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`TCP send window. ${S.acked} ≤ ${S.sent} ≤ ${S.written}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(300)}</style>

        {/* window : LastByteAcked 에서 LastByteWritten 까지 */}
        <g style={{ opacity: WinW > 0 ? 1 : 0, transition: Tr }}>
          <rect x={0} y={StripY - 18} width={100} height={3} fill={NavyText} style={{ transform: `translate(${WinX1}px, 0) scaleX(${WinW / 100})`, transition: Tr }} />
          <rect x={-1.5} y={StripY - 24} width={3} height={15} fill={NavyText} style={{ transform: `translate(${WinX1}px, 0)`, transition: Tr }} />
          <rect x={-1.5} y={StripY - 24} width={3} height={15} fill={NavyText} style={{ transform: `translate(${bx(S.written)}px, 0)`, transition: Tr }} />
          <text x={0} y={StripY - 30} fill={NavyText} fontSize={12} textAnchor="middle" style={{ transform: `translate(${WinX1 + WinW / 2}px, 0)`, transition: Tr }}>
            {Lab.window}
          </text>
        </g>

        {/* byte 띠 : 칸 i 는 byte i */}
        {Array.from({ length: Total }, (_, j) => {
          const i = j + 1
          const C = CellStyle[cellState(S, i)]
          return (
            <g key={i}>
              <rect x={bx(j) + 1} y={StripY} width={CellW - 2} height={CellH} rx={4} strokeWidth={1.5} strokeDasharray={C.dash} style={{ fill: C.fill, stroke: C.stroke, transition: Tr }} />
              <text x={bx(j) + CellW / 2} y={StripY + CellH / 2 + 1} fontSize={12} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: C.text, transition: Tr }}>
                {i}
              </text>
            </g>
          )
        })}

        {/* 포인터 : 띠 위의 경계선과 아래 이름표 (줄마다 하나, 겹쳐도 읽힌다) */}
        {Ptrs.map(({ id, n, row }) => {
          const Name = Lab[id]
          const Tw = Name.length * 7.4 + 10
          const LabelX = Math.min(Math.max(bx(n) - Tw / 2, Pad), W - Pad - Tw)
          return (
            <g key={id}>
              <g style={{ transform: `translate(${bx(n)}px, 0)`, transition: Tr }}>
                <line x1={0} y1={StripY - 5} x2={0} y2={Row[row] - 12} strokeWidth={2.5} strokeLinecap="round" style={{ stroke: colorOf(id), transition: Tr }} />
              </g>
              <text x={0} y={Row[row]} fontSize={13} fontFamily={Mono} paintOrder="stroke" stroke={Bg} strokeWidth={5} strokeLinejoin="round" style={{ fill: colorOf(id), transform: `translate(${LabelX}px, 0)`, transition: Tr }}>
                {Name}
              </text>
            </g>
          )
        })}

        {/* 부등식 */}
        <text x={W / 2} y={IneqY} fill={Fg} fontSize={14} fontFamily={Mono} textAnchor="middle">
          {S.acked} ≤ {S.sent} ≤ {S.written}
        </text>

        {/* 칸 색 안내 */}
        {[
          ['acked', Lab.cellAcked],
          ['sent', Lab.cellSent],
          ['ready', Lab.cellReady],
        ].map(([st, t], i) => {
          const C = CellStyle[st as CellState]
          const x = Pad + i * 150
          return (
            <g key={st}>
              <rect x={x} y={LegendY - 8} width={16} height={16} rx={3} strokeWidth={1.5} strokeDasharray={C.dash} fill={C.fill} stroke={C.stroke} />
              <text x={x + 22} y={LegendY + 1} fill={Dim} fontSize={12} dominantBaseline="middle">
                {t}
              </text>
            </g>
          )
        })}

        <text x={W / 2} y={CapY} fill={Last ? Fg : Dim} fontSize={14} textAnchor="middle">
          {Caption}
        </text>
      </svg>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: '8px 8px 0' }}>
        {Btns.map((b) => (
          <button key={b.id} type="button" disabled={!b.on} onClick={() => act(b.id)} style={btnStyle(b.on, Last === b.id)}>
            {b.text}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setS(initial({ acked: A0, sent: S0, written: W0 }, Total))
            setLast(null)
          }}
          style={btnStyle(true, false)}
        >
          {Lab.reset}
        </button>
      </div>
    </div>
  )
}

// 눌러서 쓰는 버튼 : 높이 44, 마지막에 누른 것은 보라 테두리
function btnStyle(on: boolean, last: boolean) {
  return {
    boxSizing: 'border-box' as const,
    minWidth: 88,
    minHeight: 44,
    padding: '0 14px',
    background: 'none',
    border: `1px solid ${last ? Primary : Line}`,
    borderRadius: 10,
    color: Fg,
    fontSize: 14,
    opacity: on ? 1 : 0.35,
    cursor: on ? 'pointer' : 'default',
    touchAction: 'manipulation' as const,
  }
}
