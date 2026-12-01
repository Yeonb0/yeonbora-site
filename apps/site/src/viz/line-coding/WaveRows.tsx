// 다단계 line coding 시각화 공용 그리기 : bit 머리 · 지금 칸 띠 · 칸 경계 · level 계단 파형 · 앞으로 뻗는 clip
// 모양은 line-coding/index.tsx 와 같다 (svg 자체는 각 시각화의 index.tsx 가 연다)
import { useId } from 'react'
import { FadeInClass, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { useSteps } from '../steps'
import type { Values } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import type { Mark, Sub } from './multi'

const { fg: Fg, dim: Dim, line: Line, point: Point, navyPoint: Navy, navyText: NavyText } = Role

export const Mono = 'ui-monospace, monospace'
export const StepMs = 700
export const HoldMs = 2200

const Pad = 10
const LabelW = 72
const MaxW = 440
const MinW = 380
const MaxCw = 40

// 입력 칸의 bit 열 : 0 · 1 만이면 앞 Max 개, 아니면 빈 글자
export function readBits(raw: unknown, max: number): string {
  const S = String(raw ?? '').replace(/\s+/g, '')
  return /^[01]+$/.test(S) ? S.slice(0, max) : ''
}

// config 의 labels 묶음을 기본값과 합친다
export function readLabels<T extends Record<string, string>>(v: unknown, Defaults: T): T {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<T>
  const Out = { ...Defaults }
  for (const k of Object.keys(Defaults) as (keyof T)[]) if (typeof L[k] === 'string') Out[k] = L[k] as T[keyof T]
  return Out
}

export interface Layout {
  cw: number
  x0: number
  W: number
  H: number
  HeadY: number
  Top: number
  // 파형 영역 아래 끝과 설명 줄 위치
  BodyEnd: number
  DescY: number
  // 행마다 가운데 선 y
  Mids: number[]
}

// n 칸, 행 높이 RowHs 에 맞춘 배치 : 칸 너비는 viewBox 너비 440 안에 들어오게 줄인다 (휴대폰 360px 에서도 글자 9px 이상)
export function waveLayout(n: number, RowHs: number[]): Layout {
  const x0 = Pad + LabelW
  const cw = Math.max(12, Math.min(MaxCw, Math.floor((MaxW - x0 - Pad) / Math.max(n, 1))))
  const W = Math.max(MinW, x0 + n * cw + Pad)
  const HeadY = Pad + 12
  const Top = HeadY + 16
  const Mids: number[] = []
  let y = Top
  for (const h of RowHs) {
    Mids.push(y + h / 2)
    y += h
  }
  return { cw, x0, W, HeadY, Top, BodyEnd: y, DescY: y + 18, H: y + 18 + 36, Mids }
}

// 한 칸 단위로 장면을 넘기는 공용 상태 : 단계 · 전환 · clip id
export function useWaveScene(values: Values, count: number) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const ClipId = `wr${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  // 장면 k : 앞의 k + 1 칸을 그린 상태
  const Steps = useSteps(count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Math.max(count - 1, 0)
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)
  return { Size, Steps, LastIdx, k, T, Ms, ClipId, Reduced, Speed }
}

// 칸 from 이상 to 미만의 계단 path (y 는 가운데 선 기준, 위가 +) : from 이 0 보다 크면 앞 칸에서 올라오는 선까지
export function spanPath(Wave: number[], from: number, to: number, x0: number, Mid: number, cw: number, Unit: number): string {
  const y = (l: number) => Mid - l * Unit
  let d = from > 0 ? `M${x0 + from * cw} ${y(Wave[from - 1])}V${y(Wave[from])}` : `M${x0} ${y(Wave[0])}`
  for (let i = from; i < to; i++) {
    if (i > from && Wave[i] !== Wave[i - 1]) d += `V${y(Wave[i])}`
    d += `H${x0 + (i + 1) * cw}`
  }
  return d
}

interface FrameProps {
  L: Layout
  // 머리에 쓸 칸마다의 글자
  Heads: string[]
  k: number
  T: string
  ClipId: string
}

// 맨 앞 : clip 정의 + 지금 칸 띠 + 칸 경계 + 머리 글자
export function WaveFrame({ L, Heads, k, T, ClipId }: FrameProps) {
  const n = Heads.length
  const FullW = n * L.cw
  const ShownW = (k + 1) * L.cw
  return (
    <>
      <defs>
        <clipPath id={ClipId}>
          <rect x={L.x0 - FullW} y={0} width={FullW} height={L.H} style={{ transform: `translateX(${ShownW}px)`, transition: T }} />
        </clipPath>
      </defs>
      <rect x={L.x0} y={L.HeadY - 12} width={L.cw} height={L.BodyEnd - L.HeadY + 12 + 4} fill={Navy} opacity={0.25} style={{ transform: `translateX(${k * L.cw}px)`, transition: T }} />
      {Array.from({ length: n + 1 }, (_, i) => (
        <line key={`b${i}`} x1={L.x0 + i * L.cw} x2={L.x0 + i * L.cw} y1={L.Top - 4} y2={L.BodyEnd} stroke={Line} strokeWidth={1} />
      ))}
      {Heads.map((h, i) => (
        <text key={`t${i}`} x={L.x0 + i * L.cw + L.cw / 2} y={L.HeadY} style={{ fill: i === k ? NavyText : i < k ? Fg : Dim, transition: T }} fontSize={13} fontWeight={i === k ? 700 : 400} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
          {h}
        </text>
      ))}
    </>
  )
}

export interface Tick {
  v: number
  text: string
}

interface RowProps {
  L: Layout
  Wave: number[]
  Mid: number
  Unit: number
  Ticks: Tick[]
  name: string
  ClipId: string
  color: string
  width?: number
  bold?: boolean
}

// 파형 한 행 : 이름 · level 눈금 · 가운데 점선 · 계단 파형 (clip 안에서만 보임)
export function WaveRow({ L, Wave, Mid, Unit, Ticks, name, ClipId, color, width = 2, bold = false }: RowProps) {
  return (
    <g>
      <text x={Pad} y={Mid} fill={bold ? Fg : Dim} fontSize={12} fontWeight={bold ? 700 : 400} dominantBaseline="middle">
        {name}
      </text>
      <line x1={L.x0} x2={L.x0 + Wave.length * L.cw} y1={Mid} y2={Mid} stroke={Line} strokeWidth={1} strokeDasharray="1 3" />
      {Ticks.map((t) => (
        <text key={t.v} x={L.x0 - 6} y={Mid - t.v * Unit} fill={Dim} fontSize={11} textAnchor="end" dominantBaseline="middle">
          {t.text}
        </text>
      ))}
      <path d={spanPath(Wave, 0, Wave.length, L.x0, Mid, L.cw, Unit)} clipPath={`url(#${ClipId})`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />
    </g>
  )
}

interface ScrambleProps {
  L: Layout
  Out: number[]
  Subs: Sub[]
  Marks: Record<number, Mark>
  // 치환 파형 행의 가운데 y 와 단위
  Mid: number
  Unit: number
  ClipId: string
  // 홀짝 글자 (HDB3) 를 행 아래에 쓸 때의 y, 없으면 안 쓴다
  ParityY?: number
  Parity?: { odd: string; even: string }
}

// 치환한 칸 : 두 행에 걸친 옅은 노랑 띠 + 치환 구간 파형 노랑 + V · B 글자
export function ScrambleMarks({ L, Out, Subs, Marks, Mid, Unit, ClipId, ParityY, Parity }: ScrambleProps) {
  return (
    <g clipPath={`url(#${ClipId})`}>
      {Subs.map((s) => (
        <g key={s.at}>
          <rect x={L.x0 + s.at * L.cw} y={L.Top} width={s.len * L.cw} height={L.BodyEnd - L.Top} fill={Point} opacity={0.12} />
          <path d={spanPath(Out, s.at, s.at + s.len, L.x0, Mid, L.cw, Unit)} fill="none" stroke={Point} strokeWidth={2.5} strokeLinejoin="round" />
          {Parity && ParityY !== undefined && s.parity && (
            <text x={L.x0 + s.at * L.cw + (s.len * L.cw) / 2} y={ParityY} fill={Point} fontSize={11} textAnchor="middle" dominantBaseline="middle">
              {Parity[s.parity]}
            </text>
          )}
        </g>
      ))}
      {Object.entries(Marks).map(([i, m]) => {
        const c = Number(i)
        const Up = Out[c] > 0
        return (
          <text key={i} x={L.x0 + c * L.cw + L.cw / 2} y={Mid + (Up ? -1 : 1) * (Unit + 9)} fill={Point} fontSize={12} fontWeight={700} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
            {m}
          </text>
        )
      })}
    </g>
  )
}

// 설명 줄 (많아야 두 줄) : 장면이 바뀔 때마다 나타난다
export function DescLines({ L, Lines, k, accent }: { L: Layout; Lines: string[]; k: number; accent?: boolean }) {
  return (
    <>
      {Lines.filter(Boolean).map((s, j) => (
        <text key={`d${k}-${j}`} className={FadeInClass} x={L.W / 2} y={L.DescY + j * 18} fill={accent && j === 0 ? Point : j === 0 ? Fg : Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {s}
        </text>
      ))}
    </>
  )
}
