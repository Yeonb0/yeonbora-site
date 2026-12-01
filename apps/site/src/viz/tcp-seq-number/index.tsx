// TCP sequence number : segment 가 byte 띠 위에 하나씩 놓이고, seq + length 가 어긋나는 곳에서 빠진 byte 가 드러난다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { buildScenes, type SeqScene } from './seq'

const W = 480
const Pad = 20
const GapLabelY = 54
const StripY = 70
const StripH = 48
const AxisY = StripY + StripH + 18
const CapY = AxisY + 38
const H = CapY + 20 + 18
const StepMs = 1100
const HoldMs = 2600
const Mono = 'ui-monospace, monospace'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyPoint: Navy, navyText: NavyText } = Role

type Labels = Record<'seq' | 'length' | 'gap', string>
const LabelDefaults: Labels = { seq: 'seq', length: 'length', gap: '빠진 byte' }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { ...LabelDefaults, ...Object.fromEntries(Object.entries(L).filter(([, x]) => typeof x === 'string')) }
}

// 장면 설명 : seq + length 로 다음 번호를 알고, 어긋나면 빠진 byte
function describe(S: SeqScene, start: number): string[] {
  if (!S.seg) return [`첫 byte 에 random 번호 부여 → ${start}`]
  const { seq, len, end } = S.seg
  if (S.gap) return [`앞 segment 의 seq + length = ${S.expected}`, `이 segment 의 seq = ${seq} → byte ${S.gap.from} ~ ${S.gap.to} 빠짐`]
  return [`seq ${seq} + length ${len} = ${end}`]
}

export default function TcpSeqNumber({ values }: VizProps) {
  const Start = Math.max(0, Math.round(Number(values.start ?? 1000)))
  const Count = Math.round(Number(values.count) || 4)
  const Len = Math.round(Number(values.length) || 100)
  const Missing = Math.round(Number(values.missing ?? 3))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Scenes = useMemo(() => buildScenes({ start: Start, count: Count, length: Len, missing: Missing }), [Start, Count, Len, Missing])
  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Scenes.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const Tr = tween(Reduced, Ms, ['fill', 'stroke', 'opacity'])

  const Scene = Scenes[k]
  const Shown = Scenes.slice(1, k + 1)
  const Gaps = Shown.filter((s) => s.gap)
  const Span = Count * Len
  const x0 = Pad
  const PW = W - Pad * 2
  const X = (byte: number) => x0 + ((byte - Start) / Span) * PW
  // 축에 쓰는 번호 : 처음 · 놓인 segment 의 앞뒤
  const Marks = [...new Set([Start, ...Shown.flatMap((s) => [s.seg!.seq, s.seg!.end])])].sort((a, b) => a - b)
  const Caption = describe(Scene, Start)
  const Newest = Scene.seg

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`TCP sequence number. ${Caption.join(' ')}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* byte 띠 바탕 */}
        <rect x={x0} y={StripY} width={PW} height={StripH} rx={4} fill="none" stroke={Line} strokeWidth={1.5} />

        {/* 빠진 byte */}
        {Gaps.map((s) => {
          const G = s.gap!
          const New = s === Scene
          const Gx = X(G.from)
          const Gw = X(G.to + 1) - Gx
          const Text = `${Lab.gap} ${G.from} ~ ${G.to}`
          const Tw = Text.length * 7.2
          const Cx = Math.min(Math.max(Gx + Gw / 2, Pad + Tw / 2), W - Pad - Tw / 2)
          return (
            <g key={`g${G.from}`} className={New ? FadeInClass : undefined}>
              <rect x={Gx + 1} y={StripY} width={Math.max(0, Gw - 2)} height={StripH} rx={4} fill={Point} fillOpacity={0.14} stroke={Point} strokeWidth={2} strokeDasharray="5 4" />
              <text x={Cx} y={GapLabelY} fill={Point} fontSize={13} textAnchor="middle">
                {Text}
              </text>
            </g>
          )
        })}

        {/* segment : 도착한 순서대로 놓인다 */}
        {Shown.map((s) => {
          const a = s.seg!
          const New = s === Scene
          const Odd = a.n % 2 === 1
          const Bx = X(a.seq)
          const Bw = X(a.end) - Bx
          return (
            <g key={a.n} className={New ? FadeInClass : undefined}>
              <rect x={Bx + 1} y={StripY + 1} width={Math.max(0, Bw - 2)} height={StripH - 2} rx={4} strokeWidth={New ? 2.5 : 1.5} style={{ fill: Odd ? Deep : Navy, stroke: New ? Point : Odd ? Primary : NavyText, transition: Tr }} />
              <text x={Bx + Bw / 2} y={StripY + StripH / 2 - 8} fill={Fg} fontSize={12} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {Lab.seq} {a.seq}
              </text>
              <text x={Bx + Bw / 2} y={StripY + StripH / 2 + 9} fill={Fg} fontSize={12} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" opacity={0.85}>
                {Lab.length} {a.len}
              </text>
            </g>
          )
        })}

        {/* 축 : byte 번호 */}
        {Marks.map((m) => (
          <g key={m}>
            <line x1={X(m)} y1={StripY + StripH} x2={X(m)} y2={StripY + StripH + 6} stroke={Dim} strokeWidth={1.5} />
            <text x={X(m)} y={AxisY + 4} fill={Dim} fontSize={12} fontFamily={Mono} textAnchor="middle">
              {m}
            </text>
          </g>
        ))}

        {/* 지금 segment 가 시작해야 하는 번호 */}
        {Newest && Scene.expected !== undefined && !Scene.gap && (
          <path d={`M${X(Scene.expected) - 5} ${StripY - 9}h10l-5 7z`} fill={NavyText} className={FadeInClass} key={`e${k}`} />
        )}

        <text key={`cap${k}`} className={FadeInClass} fill={Scene.gap ? Point : Fg} fontSize={14} textAnchor="middle">
          {Caption.map((t, j) => (
            <tspan key={j} x={W / 2} y={CapY + j * 20}>
              {t}
            </tspan>
          ))}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
