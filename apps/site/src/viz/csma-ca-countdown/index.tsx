// CSMA/CA Contention Window 예제 손글씨 (원본 medium-access-control img_13) : A · B · C 가 IFS 50 뒤 countdown,
// 먼저 0 이 된 쪽이 보내는 동안 나머지는 멈췄다가 (Busy) 다시 IFS 뒤 이어서 센다. 시계가 흐르며 칸이 채워진다. 시각은 μs
import { Hatch, Panel, Shell, Txt, useClock } from '../mac-time'
import { Navy, Purple, PurpleTint, Role, Yellow } from '../palette'
import type { VizProps } from '../types'

const { fg: Fg, onPoint: Ink, point: Busy, navyPoint: Now } = Role
const W = 480
const x = (t: number) => 24 + (t + 50) * 0.555
const RowY = [62, 112, 162]
const RowH = 44
const AxisY = 216
const H = 246

// 칸 : 시작 · 끝 · 줄 (여러 줄이면 [위, 아래]) · 글 · 색
interface Blk {
  t0: number
  t1: number
  rows: [number, number]
  text: string
  fill: string
}
const IfsC = Yellow[1]
const AC = Purple.matteLilacRose
const BC = Navy[3]
const CC = PurpleTint[16]
const Blocks: Blk[] = [
  { t0: 4, t1: 46, rows: [0, 2], text: 'IFS\n50', fill: IfsC },
  { t0: 54, t1: 148, rows: [0, 0], text: 'A\ncountdown\n5칸→100μs', fill: AC },
  { t0: 54, t1: 148, rows: [1, 1], text: 'B\ncountdown\n5칸→100μs', fill: BC },
  { t0: 54, t1: 148, rows: [2, 2], text: 'C\ncountdown\n5칸→100μs', fill: CC },
  { t0: 254, t1: 296, rows: [1, 2], text: 'IFS\n50', fill: IfsC },
  { t0: 304, t1: 398, rows: [1, 1], text: 'B\ncountdown\n5칸→100μs', fill: BC },
  { t0: 304, t1: 398, rows: [2, 2], text: 'C\ncountdown\n5칸→100μs', fill: CC },
  { t0: 504, t1: 546, rows: [2, 2], text: 'IFS\n50', fill: IfsC },
  { t0: 554, t1: 648, rows: [2, 2], text: 'C\ncountdown\n5칸→100μs', fill: CC },
]
// 손글씨 메모 : 나타나는 시각 · 자리 · 글
const Notes: { t: number; x: number; row: number; text: string }[] = [
  { t: 150, x: 152, row: 0, text: '→ send\n시작' },
  { t: 250, x: 252, row: 0, text: '→ 전송끝' },
  { t: 150, x: 160, row: 1, text: 'window\n= 5' },
  { t: 150, x: 160, row: 2, text: 'window\n= 10' },
  { t: 400, x: 402, row: 1, text: '→ send\n시작' },
  { t: 400, x: 410, row: 2, text: 'window\n= 5' },
  { t: 650, x: 652, row: 2, text: '→ send\n시작' },
]
// Busy 빗금 (모든 줄) 과 위 글
const Busys: { t0: number; t1: number; label: number }[] = [
  { t0: -44, t1: -10, label: -30 },
  { t0: 226, t1: 248, label: 236 },
  { t0: 476, t1: 498, label: 488 },
]
const Ticks = [50, 150, 250, 300, 400, 500, 550, 650, 750]
const Tall = [0, 150, 250, 400, 500]
const Marks = [-50, 0, 50, 150, 250, 300, 400, 500, 550, 650, 760]

// 장면마다 한 줄 설명 (본문 · 원본 그림에서, clock.k 순서)
export const SceneNotes = [
  'A · B · C 모두 보낼 frame 이 있고, channel 은 Busy 다',
  'Busy 가 끝나고 channel 이 idle 이 된다',
  'A · B · C 가 IFS 50 을 기다린다',
  'A · B · C 가 5칸 → 100μs countdown, 먼저 0 이 된 A 가 send 시작',
  'A 가 보내는 동안 B (window 5) · C (window 10) 는 pause, 전송끝',
  '다시 idle, B · C 는 초기화된 IFS 50 을 기다린다',
  'B · C 가 countdown 을 이어가 B 가 send 시작, C 는 window 5',
  'B 가 보내는 동안 Busy, C 의 countdown 은 pause',
  '다시 idle, C 가 IFS 50 을 기다린다',
  'C 가 남은 5칸 → 100μs countdown 하고 send 시작',
  'C 가 frame 을 보낸다 (transmission time 100μs)',
]

export default function CsmaCaCountdown({ values }: VizProps) {
  const C = useClock(Marks, 68, values)
  return (
    <Shell size={Number(values.size) || 560} clock={C} notes={SceneNotes}>
      <Panel w={W} h={H} aria="CSMA/CA contention window 예제 : IFS 50 뒤 A · B · C countdown, A send 시작 → 전송끝, 다시 IFS 뒤 B send 시작, 다시 IFS 뒤 C send 시작">
        {/* 세로줄 · 시간축 */}
        {Tall.map((t) => (
          <line key={t} x1={x(t)} y1={40} x2={x(t)} y2={AxisY + 10} stroke={Fg} strokeWidth={1.3} />
        ))}
        <line x1={x(750)} y1={RowY[1]} x2={x(750)} y2={AxisY} stroke={Fg} strokeWidth={1.3} />
        <line x1={x(-50)} y1={AxisY} x2={x(760)} y2={AxisY} stroke={Fg} strokeWidth={1.5} />
        {Ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} y1={AxisY} x2={x(t)} y2={AxisY + 8} stroke={Fg} strokeWidth={1.3} />
            <Txt x={x(t)} y={AxisY + 24} t={String(t)} size={11} />
          </g>
        ))}
        {/* Busy : 빗금이 시간을 따라 차오른다 */}
        {Busys.map((b, i) => (
          <g key={i}>
            <Txt x={x(b.label)} y={18} t={i === 0 ? '↓ Busy' : 'Busy ↓'} size={12} fill={Busy} />
            {C.now(b.t0) && <Hatch x0={x(b.t0)} x1={x(C.upto(b.t0, b.t1))} y0={RowY[0] - 6} y1={RowY[2] + RowH} color={Busy} />}
          </g>
        ))}
        {/* 칸 : 시작 시각부터 지금까지 */}
        {Blocks.map((b, i) => {
          if (!C.now(b.t0)) return null
          const Y0 = RowY[b.rows[0]]
          const Y1 = RowY[b.rows[1]] + RowH
          const Lines = b.text.split('\n')
          return (
            <g key={i}>
              <rect x={x(b.t0)} y={Y0} width={x(C.upto(b.t0, b.t1)) - x(b.t0)} height={Y1 - Y0} rx={6} fill={b.fill} />
              {C.now((b.t0 + b.t1) / 2) && <Txt x={x((b.t0 + b.t1) / 2)} y={(Y0 + Y1) / 2 - ((Lines.length - 1) * 11.5) / 2 + 3.5} t={b.text} size={9.5} fill={Ink} halo={false} fade />}
            </g>
          )
        })}
        {Notes.filter((n) => C.now(n.t)).map((n, i) => (
          <Txt key={i} x={x(n.x)} y={RowY[n.row] + RowH / 2 + 4 - (n.text.includes('\n') ? 6 : 0)} t={n.text} size={10} anchor="start" fade />
        ))}
        {/* 지금 시각 */}
        {C.T < 760 && <line x1={x(C.T)} y1={40} x2={x(C.T)} y2={AxisY} stroke={Now} strokeWidth={1.4} strokeDasharray="2 3" />}
      </Panel>
    </Shell>
  )
}
