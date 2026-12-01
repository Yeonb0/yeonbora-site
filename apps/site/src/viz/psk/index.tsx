// PSK : 같은 bit 열을 BPSK (위상 2개) 와 QPSK (위상 4개) 로 보내 파형과 constellation 점을 나란히 본다
import { useId, useMemo } from 'react'
import { tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { bitsPer, carrier, constellation, Phases, pskSymbols, type Mode } from './psk'

const W = 440
const Pad = 12
const WaveW = 292
const RowH = 112
const RowTop = 28
const Amp = 30
const ConX = 372
const ConR = 34
const StepMs = 1300
const HoldMs = 2600
const Mono = 'ui-monospace, monospace'

// 지금 symbol 의 점은 포인트 노랑, 지금 bit 칸은 포인트 남색 띠
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = Record<'bpsk' | 'qpsk' | 'note', string>
const Default: Labels = { bpsk: '', qpsk: '', note: '' }
const readLabels = (v: unknown): Labels => ({ ...Default, ...((typeof v === 'object' && v ? v : {}) as Partial<Labels>) })

const Modes: Mode[] = ['bpsk', 'qpsk']

export default function Psk({ values }: VizProps) {
  const Raw = String(values.input ?? '')
  const Clean = /^[01]+$/.test(Raw) ? Raw.slice(0, 12) : ''
  const Bits = Clean.slice(0, Clean.length - (Clean.length % 2))
  const Cycles = Math.min(3, Math.max(1, Math.round(Number(values.cycles) || 2)))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const Symbols = useMemo(() => Modes.map((m) => pskSymbols(m, Bits)), [Bits])

  const Steps = useSteps(Bits.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(Bits.length - 1, 0)
  const k = Math.min(Steps.k, LastIdx)

  if (Bits.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const BitW = WaveW / Bits.length
  const T = tween(Reduced, tweenMs(StepMs, Speed))
  const NoteLines = Lab.note.split('|')
  const RowsEnd = RowTop + RowH * 2
  const H = RowsEnd + 14 + NoteLines.length * 18 + 4

  // 반송파 path : symbol 마다 위상이 바뀌고, 바뀌는 자리는 수직선으로 이어진다
  const wavePath = (m: Mode, mid: number) => {
    const Per = bitsPer(m)
    const Pts: string[] = []
    Symbols[Modes.indexOf(m)].forEach((s, j) => {
      const Steps2 = 24 * Per
      for (let n = 0; n <= Steps2; n++) {
        const u = (n / Steps2) * Per * Cycles
        const x = Pad + (j * Per + (n / Steps2) * Per) * BitW
        Pts.push(`${Pts.length === 0 ? 'M' : 'L'}${x.toFixed(1)} ${(mid - Amp * carrier(s.phase, u)).toFixed(1)}`)
      }
    })
    return Pts.join('')
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`BPSK 와 QPSK : bit ${Bits}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          {Modes.map((m) => {
            // QPSK 는 symbol 이 끝까지 그려진 채로 나타난다
            const Shown = Math.min(Bits.length, (Math.floor(k / bitsPer(m)) + 1) * bitsPer(m)) * BitW
            return (
              <clipPath key={m} id={`${Id}${m}`}>
                <rect x={Pad - WaveW} y={0} width={WaveW} height={H} style={{ transform: `translateX(${Shown}px)`, transition: T }} />
              </clipPath>
            )
          })}
        </defs>

        {/* 지금 bit 칸 */}
        <rect x={Pad} y={RowTop - 4} width={BitW} height={RowH * 2 - 2} fill={Navy} opacity={0.22} style={{ transform: `translateX(${k * BitW}px)`, transition: T }} />
        {Array.from({ length: Bits.length + 1 }, (_, i) => (
          <line key={`b${i}`} x1={Pad + i * BitW} x2={Pad + i * BitW} y1={RowTop - 4} y2={RowsEnd - 6} stroke={Line} strokeWidth={1} />
        ))}
        {Bits.split('').map((b, i) => (
          <text key={`t${i}`} x={Pad + i * BitW + BitW / 2} y={RowTop - 14} style={{ fill: i === k ? NavyText : i < k ? Fg : Dim, transition: T }} fontSize={14} fontWeight={i === k ? 700 : 400} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
            {b}
          </text>
        ))}

        {Modes.map((m, r) => {
          const Y0 = RowTop + r * RowH
          const Mid = Y0 + 62
          const Cy = Mid
          const Per = bitsPer(m)
          const Idx = Math.min(Symbols[r].length - 1, Math.floor(k / Per))
          const Now = Symbols[r][Idx]
          const Pt = constellation(Now.phase)
          return (
            <g key={m}>
              <text x={Pad} y={Y0 + 12} fill={Fg} fontSize={13} fontWeight={700}>
                {Lab[m]}
              </text>
              <text x={Pad + 52} y={Y0 + 12} fill={NavyText} fontSize={12} fontFamily={Mono}>
                {Now.code} → {Now.phase}˚
              </text>
              <line x1={Pad} x2={Pad + WaveW} y1={Mid} y2={Mid} stroke={Line} strokeWidth={1} strokeDasharray="1 3" />
              <path d={wavePath(m, Mid)} clipPath={`url(#${Id}${m})`} fill="none" stroke={Primary} strokeWidth={2} strokeLinejoin="round" />

              {/* constellation : 반지름 = 진폭 (그대로), 각도 = 위상 */}
              <circle cx={ConX} cy={Cy} r={ConR} fill="none" stroke={Line} strokeWidth={1} strokeDasharray="3 3" />
              <line x1={ConX - ConR - 8} x2={ConX + ConR + 8} y1={Cy} y2={Cy} stroke={Line} strokeWidth={1} />
              <line x1={ConX} x2={ConX} y1={Cy - ConR - 8} y2={Cy + ConR + 8} stroke={Line} strokeWidth={1} />
              {Phases[m].map((ph, j) => {
                const P = constellation(ph)
                const Code = j.toString(2).padStart(Per, '0')
                const On = j === parseInt(Now.code, 2)
                return (
                  <g key={Code}>
                    <circle cx={ConX + P.x * ConR} cy={Cy - P.y * ConR} r={4} style={{ fill: On ? Point : Primary, transition: T }} />
                    <text x={ConX + P.x * (ConR + 15)} y={Cy - P.y * (ConR + 15)} fill={On ? Fg : Dim} fontSize={11} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ transition: T }}>
                      {Code}
                    </text>
                  </g>
                )
              })}
              <g style={{ transform: `translate(${ConX + Pt.x * ConR}px, ${Cy - Pt.y * ConR}px)`, transition: T }}>
                <circle r={9} fill="none" stroke={NavyText} strokeWidth={2} />
              </g>
            </g>
          )
        })}

        <text fill={Fg} fontSize={13} textAnchor="middle">
          {NoteLines.map((ln, j) => (
            <tspan key={j} x={W / 2} y={RowsEnd + 14 + j * 18} fill={j === 0 ? Fg : Dim}>
              {ln}
            </tspan>
          ))}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
