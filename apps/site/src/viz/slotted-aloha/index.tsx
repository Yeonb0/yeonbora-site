// Slotted ALOHA : Pure 와 Slotted 의 시간축을 겹쳐 놓고, slot 때문에 앞쪽 vulnerable time 이 사라져 2 T_fr 가 T_fr 로 줄어드는 것을 본다
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { collidesPure, collidesSlotted, overlap, pureVulnerable, slottedVulnerable, type Span } from './vulnerable'

const W = 440
const X0 = 36
const Right = 16
const Range = 4
const Unit = (W - X0 - Right) / Range
const RowH = 26
const FrameH = 20
const StepMs = 1500
const HoldMs = 2800
const T0 = 2

// 겹침은 포인트 노랑, 보내려는 frame A 는 주 색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, navyText: NavyText } = Role

type Labels = { pure: string; slotted: string; slotNote: string; gone: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { pure: L.pure ?? '', slotted: L.slotted ?? '', slotNote: L.slotNote ?? '', gone: L.gone ?? '' }
}

const x = (t: number) => X0 + t * Unit
const Captions: string[][] = [
  ['Pure : 보낼 frame 이 생기면 바로 전송'],
  ['앞 frame B 의 끝이 A 의 시작과 겹침'],
  ['A 의 끝이 뒤 frame C 의 시작과 겹침', 'vulnerable time = 2 × T_fr'],
  ['Slotted : slot 시작에만 전송', 'B · C 는 A 와 겹치지 않음'],
  ['앞쪽 vulnerable time 이 사라지고 같은 slot 만 겹침', 'T_fr = Pure 의 1/2'],
]

export default function SlottedAloha({ values }: VizProps) {
  const Gap = Math.min(0.9, Math.max(0.1, Number(values.gap) || 0.5))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Steps = useSteps(Captions.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Captions.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms)

  const LP = 10
  const LS = 150
  const PureRow = (r: number) => LP + 24 + r * RowH
  const SlotRow = (r: number) => LS + 24 + r * RowH
  const AxisY = PureRow(3) + 2
  const CapY = SlotRow(4) + 22
  const H = CapY + 36 + 12
  const Mono = 'ui-monospace, monospace'

  // Pure : B 는 A 보다 Gap 먼저, C 는 A 가 끝나기 전 Gap 뒤에 시작
  const B: Span = { start: T0 - Gap, end: T0 - Gap + 1 }
  const A: Span = { start: T0, end: T0 + 1 }
  const C: Span = { start: T0 + Gap, end: T0 + Gap + 1 }
  const PureBand = pureVulnerable(T0, 1)
  const SlotBand = slottedVulnerable(T0, 1)
  // 시작점으로 겹침을 가렸는지 (노트 규칙) 확인해 겹침 표시를 그린다
  const OverB = collidesPure(T0, B.start, 1) ? overlap(B, A) : null
  const OverC = collidesPure(T0, C.start, 1) ? overlap(A, C) : null
  const SlotFrames = [
    { name: "B'", s: 1, row: 0 },
    { name: "A'", s: 2, row: 1 },
    { name: "D'", s: 2, row: 2 },
    { name: "C'", s: 3, row: 3 },
  ]
  const OverD = collidesSlotted(2, 2) ? overlap({ start: 2, end: 3 }, { start: 2, end: 3 }) : null

  const frame = (key: string, S: Span, y: number, name: string, target: boolean, fade: boolean) => (
    <g key={key} className={fade ? FadeInClass : undefined}>
      <rect x={x(S.start)} y={y} width={(S.end - S.start) * Unit} height={FrameH} rx={4} strokeWidth={1.5} style={{ fill: target ? Primary : Deep, stroke: Primary }} />
    </g>
  )
  // frame 이름 : 겹침 표시 위에 얹어 가려지지 않게 따로 그린다
  const label = (key: string, S: Span, y: number, name: string, target: boolean, fade: boolean) => (
    <text key={`lb${key}`} className={fade ? FadeInClass : undefined} x={x(S.start) + ((S.end - S.start) * Unit) / 2} y={y + FrameH / 2 + 1} fill={target ? Role.onPoint : Fg} fontSize={13} fontWeight={700} textAnchor="middle" dominantBaseline="middle">
      {name}
    </text>
  )
  // 겹친 구간 : 두 frame 의 겹친 자리에 노랑 테두리, 두 줄 사이는 노랑으로 이음
  const over = (key: string, S: Span, rowTop: number) => {
    const Wd = (S.end - S.start) * Unit
    return (
      <g key={key} className={FadeInClass}>
        {[rowTop, rowTop + RowH].map((y) => (
          <rect key={y} x={x(S.start)} y={y} width={Wd} height={FrameH} rx={4} fill={Point} fillOpacity={0.25} stroke={Point} strokeWidth={3} />
        ))}
        <rect x={x(S.start)} y={rowTop + FrameH} width={Wd} height={RowH - FrameH} fill={Point} />
      </g>
    )
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Pure 와 Slotted ALOHA 의 vulnerable time 비교. ${Captions[k].join(' ')}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 두 시간축을 맞추는 세로선 */}
        {[1, 2, 3].map((t) => (
          <line key={t} x1={x(t)} x2={x(t)} y1={LP + 18} y2={SlotRow(4) - 4} stroke={Line} strokeWidth={1} strokeDasharray="2 4" />
        ))}

        {/* Pure 줄 */}
        <text x={X0} y={LP + 11} fill={Fg} fontSize={12} fontWeight={700}>
          {Lab.pure}
        </text>
        {k >= 2 && (
          <g key="pb" className={FadeInClass}>
            <rect x={x(PureBand.start)} y={LP + 18} width={(PureBand.end - PureBand.start) * Unit} height={AxisY - LP - 20} rx={4} fill={Line} opacity={0.55} />
            <text x={x((PureBand.start + PureBand.end) / 2)} y={LP + 11} fill={NavyText} fontSize={12} textAnchor="middle">
              vulnerable 2 × T_fr
            </text>
          </g>
        )}
        {k >= 1 && frame('B', B, PureRow(0), 'B', false, k === 1)}
        {frame('A', A, PureRow(1), 'A', true, false)}
        {k >= 2 && frame('C', C, PureRow(2), 'C', false, k === 2)}
        {k >= 1 && OverB && over('ob', OverB, PureRow(0))}
        {k >= 2 && OverC && over('oc', OverC, PureRow(1))}
        {k >= 1 && label('B', { start: B.start, end: OverB ? OverB.start : B.end }, PureRow(0), 'B', false, k === 1)}
        {label('A', A, PureRow(1), 'A', true, false)}
        {k >= 2 && label('C', { start: OverC ? OverC.end : C.start, end: C.end }, PureRow(2), 'C', false, k === 2)}

        <line x1={x(0)} x2={x(Range)} y1={AxisY} y2={AxisY} stroke={Line} strokeWidth={1} />
        {[1, 2, 3].map((t) => (
          <text key={t} x={x(t)} y={AxisY + 14} fill={t === 2 ? Fg : Dim} fontSize={11} textAnchor="middle" fontFamily={Mono}>
            {t === 1 ? 't - T_fr' : t === 2 ? 't' : 't + T_fr'}
          </text>
        ))}

        {/* Slotted 줄 */}
        <text x={X0} y={LS + 11} fill={k >= 3 ? Fg : Dim} fontSize={12} fontWeight={700} style={{ transition: T }}>
          {Lab.slotted}
        </text>
        {k >= 3 && (
          <g key="slots" className={FadeInClass}>
            <text x={X0 + 100} y={LS + 11} fill={Dim} fontSize={12}>
              {Lab.slotNote}
            </text>
            {Array.from({ length: Range + 1 }, (_, t) => (
              <line key={t} x1={x(t)} x2={x(t)} y1={LS + 18} y2={SlotRow(4) - 4} stroke={Primary} strokeWidth={1.5} />
            ))}
          </g>
        )}
        {k >= 4 && (
          <g key="sb" className={FadeInClass}>
            <rect x={x(PureBand.start)} y={LS + 18} width={(SlotBand.start - PureBand.start) * Unit} height={SlotRow(4) - LS - 22} rx={4} fill="none" stroke={Dim} strokeWidth={1.5} strokeDasharray="4 3" />
            <text x={x((PureBand.start + SlotBand.start) / 2)} y={SlotRow(2) + FrameH / 2 + 1} fill={Dim} fontSize={12} textAnchor="middle" dominantBaseline="middle">
              {Lab.gone}
            </text>
            <rect x={x(SlotBand.start)} y={LS + 18} width={(SlotBand.end - SlotBand.start) * Unit} height={SlotRow(4) - LS - 22} rx={4} fill={Line} opacity={0.55} />
            <text x={x((SlotBand.start + SlotBand.end) / 2) + 36} y={LS + 11} fill={NavyText} fontSize={12} textAnchor="middle">
              vulnerable T_fr
            </text>
          </g>
        )}
        {k >= 3 && SlotFrames.filter((f) => f.name !== "D'").map((f) => frame(f.name, { start: f.s, end: f.s + 1 }, SlotRow(f.row), f.name.replace("'", ''), f.name === "A'", k === 3))}
        {k >= 4 && frame("D'", { start: 2, end: 3 }, SlotRow(2), 'D', false, true)}
        {k >= 4 && OverD && over('od', OverD, SlotRow(1))}
        {k >= 3 && SlotFrames.filter((f) => f.name !== "D'").map((f) => label(f.name, { start: f.s, end: f.s + 1 }, SlotRow(f.row), f.name.replace("'", ''), f.name === "A'", k === 3))}
        {k >= 4 && label("D'", { start: 2, end: 3 }, SlotRow(2), 'D', false, true)}

        {Captions[k].map((s, i) => (
          <text key={`${k}-${i}`} className={FadeInClass} x={W / 2} y={CapY + i * 18} fill={k === 4 && i === 1 ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
            {s}
          </text>
        ))}
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
