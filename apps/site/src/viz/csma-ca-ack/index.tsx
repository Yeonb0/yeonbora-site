// CSMA/CA with ACK (원본 medium-access-control img_14) : STA1 · STA2 가 DIFS · Back Off 뒤 DATA 를 보내고 AP 는 SIFS 뒤 ACK.
// 바쁜 동안 STA2 는 기다리고 (BUSY WAIT), STA1 의 Back Off 는 멈춘다 (BACK-OFF ON PAUSE). 시계가 흐르며 칸이 채워진다
// 시각은 원본 그림의 가로 픽셀
import { Arrow, HBrace, Panel, Shell, Txt, useClock } from '../mac-time'
import { FadeInClass } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'

const { fg: Fg, dim: Dim, onPoint: Ink, point: Red, primary: Green, navyPoint: Now } = Role
const W = 480
const x = (t: number) => 46 + (t - 60) * 0.53
const LaneY = [66, 146, 222]
const BoxH = 24
const H = 238

type Kind = 'ifs' | 'data' | 'off' | 'pause'
// 칸 : 줄 · 시작 · 끝 · 글 · 모양
const Boxes: { lane: number; t0: number; t1: number; text: string; kind: Kind }[] = [
  { lane: 0, t0: 65, t1: 125, text: 'DIFS', kind: 'ifs' },
  { lane: 0, t0: 130, t1: 262, text: 'DATA\n1', kind: 'data' },
  { lane: 0, t0: 340, t1: 398, text: 'DIFS', kind: 'ifs' },
  { lane: 0, t0: 398, t1: 458, text: 'Back\nOff', kind: 'off' },
  { lane: 0, t0: 458, t1: 498, text: '', kind: 'pause' },
  { lane: 0, t0: 622, t1: 660, text: 'Back\nOff', kind: 'pause' },
  { lane: 0, t0: 660, t1: 790, text: 'DATA\n3', kind: 'data' },
  { lane: 1, t0: 65, t1: 125, text: 'DIFS', kind: 'ifs' },
  { lane: 1, t0: 340, t1: 398, text: 'DIFS', kind: 'ifs' },
  { lane: 1, t0: 398, t1: 458, text: 'Back\nOff', kind: 'off' },
  { lane: 1, t0: 458, t1: 545, text: 'DATA\n2', kind: 'data' },
  { lane: 1, t0: 622, t1: 680, text: 'DIFS', kind: 'ifs' },
  { lane: 1, t0: 790, t1: 850, text: 'DIFS', kind: 'ifs' },
  { lane: 2, t0: 262, t1: 292, text: 'SIFS', kind: 'ifs' },
  { lane: 2, t0: 292, t1: 340, text: 'ACK\n1', kind: 'data' },
  { lane: 2, t0: 545, t1: 575, text: 'SIFS', kind: 'ifs' },
  { lane: 2, t0: 575, t1: 620, text: 'ACK\n2', kind: 'data' },
  { lane: 2, t0: 790, t1: 820, text: 'SIFS', kind: 'ifs' },
  { lane: 2, t0: 820, t1: 860, text: 'ACK\n3', kind: 'data' },
]
// 보내고 싶어진 때 (빨간 점선 + 아래 글)
const Wants: { lane: number; t: number }[] = [
  { lane: 0, t: 130 },
  { lane: 1, t: 160 },
  { lane: 0, t: 340 },
  { lane: 1, t: 622 },
]
// 기다림 화살표 : 위 · 아래 글
const Waits: { lane: number; t0: number; t1: number; top: string; bottom: string }[] = [
  { lane: 1, t0: 165, t1: 338, top: 'BUSY', bottom: 'WAIT' },
  { lane: 0, t0: 498, t1: 620, top: 'BUSY', bottom: 'BACK-OFF ON PAUSE' },
  { lane: 1, t0: 682, t1: 788, top: 'BUSY', bottom: 'WAIT' },
]
// 점선 세로줄 (DATA 끝 ↔ AP)
const Dots: { t: number; y0: number }[] = [
  { t: 262, y0: LaneY[0] },
  { t: 545, y0: LaneY[1] - BoxH },
  { t: 620, y0: LaneY[0] - BoxH },
  { t: 790, y0: LaneY[0] },
]
const Marks = [60, 130, 262, 340, 398, 458, 545, 620, 660, 790, 870]

function BoxView({ b, x1 }: { b: (typeof Boxes)[number]; x1: number }) {
  const X0 = x(b.t0)
  const Y = LaneY[b.lane] - BoxH
  const Wd = x1 - X0
  const Lines = b.text.split('\n')
  const Small = b.text === 'SIFS' || b.kind === 'pause'
  const Size = Small ? 7.5 : 10
  const Fill = b.kind === 'data' ? Green : b.kind === 'pause' ? Dim : 'none'
  return (
    <g>
      <rect x={X0} y={Y} width={Wd} height={BoxH} fill={Fill} stroke={b.kind === 'data' ? Green : Fg} strokeWidth={1} strokeDasharray={b.kind === 'ifs' || (b.kind === 'pause' && b.text) ? '3 2' : undefined} />
      {/* Back Off 는 time slot 칸 (20 픽셀) 마다 나눈다 */}
      {(b.kind === 'off' || (b.kind === 'pause' && !b.text)) &&
        Array.from({ length: Math.round((b.t1 - b.t0) / 20) - 1 }, (_, i) => b.t0 + (i + 1) * 20)
          .filter((t) => x(t) < x1)
          .map((t) => <line key={t} x1={x(t)} y1={Y} x2={x(t)} y2={Y + BoxH} stroke={Fg} strokeWidth={0.8} />)}
      {b.text && x1 >= x(b.t1) - 0.5 && (
        <Txt x={X0 + (x(b.t1) - X0) / 2} y={Y + BoxH / 2 + Size * 0.35 - ((Lines.length - 1) * (Size + 2)) / 2} t={b.text} size={Size} fill={b.kind === 'ifs' ? Fg : Ink} halo={false} fade />
      )}
    </g>
  )
}

// 장면마다 한 줄 설명 (본문 · 원본 그림에서, clock.k 순서)
export const SceneNotes = [
  'STA1 · STA2 · AP 의 시간줄, 오른쪽으로 시간이 흐른다',
  'STA1 · STA2 가 DIFS 를 기다리고, STA1 WANTS TO SEND',
  'STA1 이 DATA 1 을 보내는 동안 STA2 는 BUSY WAIT',
  'AP 가 SIFS 뒤 ACK 1 을 보낸다',
  '다시 STA1 · STA2 가 DIFS 를 기다린다',
  'Back Off : STA1 은 5x time slot, STA2 는 3x time slot',
  'STA2 가 먼저 DATA 2 를 보내고, STA1 의 Back Off 는 멈춘다',
  'AP 가 SIFS 뒤 ACK 2, STA1 은 BACK-OFF ON PAUSE',
  'STA1 이 남은 Back Off 를 이어가고, STA2 는 DIFS 를 기다린다',
  'STA1 이 DATA 3 을 보내는 동안 STA2 는 BUSY WAIT',
  'AP 가 SIFS 뒤 ACK 3, STA2 는 다시 DIFS 를 기다린다',
]

export default function CsmaCaAck({ values }: VizProps) {
  const C = useClock(Marks, 70, values)
  return (
    <Shell size={Number(values.size) || 560} clock={C} notes={SceneNotes}>
      <Panel w={W} h={H} aria="CSMA/CA with ACK : STA1 · STA2 의 DIFS · Back Off · DATA 1 · 2 · 3, AP 의 SIFS · ACK 1 · 2 · 3, BUSY WAIT, BACK-OFF ON PAUSE">
        {/* 줄 : 이름 + 오른쪽 화살표 */}
        {['STA1', 'STA2', 'AP'].map((n, i) => (
          <g key={n}>
            <Txt x={4} y={LaneY[i] - 8} t={n} anchor="start" size={12} weight={600} />
            <Arrow x0={x(60)} y0={LaneY[i]} x1={W - 4} y1={LaneY[i]} color={Fg} width={1.2} />
          </g>
        ))}
        <line x1={x(60)} y1={LaneY[0] - 30} x2={x(60)} y2={H - 4} stroke={Fg} strokeWidth={1.2} />
        {Dots.filter((d) => C.now(d.t)).map((d) => (
          <line key={d.t} className={FadeInClass} x1={x(d.t)} y1={d.y0} x2={x(d.t)} y2={LaneY[2] - BoxH} stroke={Dim} strokeWidth={1} strokeDasharray="1.5 2.5" />
        ))}
        {Boxes.filter((b) => C.now(b.t0)).map((b, i) => (
          <BoxView key={i} b={b} x1={x(C.upto(b.t0, b.t1))} />
        ))}
        {/* time slot 중괄호 */}
        {C.now(398) && (
          <g className={FadeInClass}>
            <HBrace x0={x(398)} x1={x(498)} y={LaneY[0] - BoxH - 3} />
            <Txt x={x(448)} y={LaneY[0] - BoxH - 14} t="5x time slot" size={9} />
            <HBrace x0={x(398)} x1={x(458)} y={LaneY[1] - BoxH - 3} />
            <Txt x={x(428)} y={LaneY[1] - BoxH - 14} t="3x time slot" size={9} />
          </g>
        )}
        {Wants.filter((w) => C.now(w.t)).map((w, i) => (
          <g key={i} className={FadeInClass}>
            <line x1={x(w.t)} y1={LaneY[w.lane] - BoxH} x2={x(w.t)} y2={LaneY[w.lane] + 24} stroke={Red} strokeWidth={1} strokeDasharray="3 2" />
            <Txt x={x(w.t) + 2} y={LaneY[w.lane] + 11} t={`STA${w.lane + 1} WANTS\nTO SEND`} size={9} fill={Red} anchor="start" />
          </g>
        ))}
        {Waits.filter((w) => C.now(w.t0)).map((w, i) => {
          const Y = LaneY[w.lane] - BoxH / 2
          return (
            <g key={i}>
              <Arrow x0={x(w.t0)} y0={Y} x1={x(w.t1)} y1={Y} p={C.part(w.t0, w.t1)} color={Red} width={1.3} />
              <Txt x={(x(w.t0) + x(w.t1)) / 2} y={Y - 4} t={w.top} size={9} fill={Red} fade />
              <Txt x={(x(w.t0) + x(w.t1)) / 2} y={Y + 10} t={w.bottom} size={w.bottom.length > 8 ? 7 : 9} fill={Red} fade />
            </g>
          )
        })}
        {/* 지금 시각 */}
        {C.T < 870 && <line x1={x(C.T)} y1={LaneY[0] - 36} x2={x(C.T)} y2={LaneY[2]} stroke={Now} strokeWidth={1.4} strokeDasharray="2 3" />}
      </Panel>
    </Shell>
  )
}
