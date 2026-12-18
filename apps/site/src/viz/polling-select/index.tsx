// Polling 의 Select · Poll (원본 medium-access-control img_16) : 왼쪽은 Primary 가 SEL 로 B 에게 보낼 것을 알리고 Data 를 보낸다,
// 오른쪽은 Primary 가 A · B 에 Poll, A 는 NAK, B 는 Data. 시계가 흐르며 화살표가 비스듬히 뻗는다 (왼쪽 다음 오른쪽)
import { Arrow, Panel, Shell, Txt, useClock } from '../mac-time'
import { FadeInClass } from '../motion'
import { Navy, Role } from '../palette'
import type { VizProps } from '../types'

const { fg: Fg, dim: Dim, line: Shade, onPoint: Ink, point: Yellow, navyText: Link } = Role
const W = 300
const H = 240
const BusY = 44

interface Msg {
  from: number
  to: number
  t0: number
  t1: number
  label: string
  data?: boolean
}
interface Side {
  title: string
  // 줄 x 와 아래 끝
  lanes: { name: string; x: number; end?: number }[]
  msgs: Msg[]
  shades: { x1: number; t0: number; t1: number }[]
  note: { x: number; t: number; text: string; anchor: 'start' | 'end' }
}

// 시각 1 = 세로 30 (왼쪽 · 오른쪽이 이어서 흐른다)
const y = (t: number, base: number) => 66 + (t - base) * 30

const Select: Side = {
  title: 'Select',
  lanes: [
    { name: 'Primary', x: 64, end: 5 },
    { name: 'A', x: 204 },
    { name: 'B', x: 262, end: 5 },
  ],
  msgs: [
    { from: 64, to: 262, t0: 0.2, t1: 0.8, label: 'SEL' },
    { from: 262, to: 64, t0: 1.2, t1: 1.8, label: 'ACK' },
    { from: 64, to: 262, t0: 2.4, t1: 3, label: 'Data', data: true },
    { from: 262, to: 64, t0: 3.6, t1: 4.1, label: 'ACK' },
  ],
  shades: [],
  note: { x: 58, t: 2.3, text: 'Select', anchor: 'end' },
}
const Poll: Side = {
  title: 'Poll',
  lanes: [
    { name: 'Primary', x: 30, end: 10.6 },
    { name: 'A', x: 190, end: 7.2 },
    { name: 'B', x: 256, end: 10.6 },
  ],
  msgs: [
    { from: 30, to: 190, t0: 5.4, t1: 5.9, label: 'Poll' },
    { from: 190, to: 30, t0: 6.3, t1: 6.8, label: 'NAK' },
    { from: 30, to: 256, t0: 7.6, t1: 8.1, label: 'Poll' },
    { from: 256, to: 30, t0: 8.5, t1: 9.1, label: 'Data', data: true },
    { from: 30, to: 256, t0: 9.5, t1: 10.1, label: 'ACK' },
  ],
  shades: [
    { x1: 190, t0: 5.05, t1: 7.2 },
    { x1: 256, t0: 7.35, t1: 10.5 },
  ],
  note: { x: 262, t: 7.6, text: 'Poll', anchor: 'start' },
}
const Base = [0, 5]
const Marks = [0, ...Select.msgs.map((m) => m.t1), ...Poll.msgs.map((m) => m.t1), 10.6]

function SideView({ s, base, C }: { s: Side; base: number; C: ReturnType<typeof useClock> }) {
  const Y = (t: number) => y(t, base)
  return (
    <Panel w={W} h={H} aria={`${s.title} : ${s.msgs.map((m) => m.label).join(', ')}`} min="260px">
      {s.shades.filter((r) => C.now(r.t0)).map((r, i) => (
        <rect key={i} x={s.lanes[0].x} y={Y(r.t0)} width={r.x1 - s.lanes[0].x + 14} height={Y(C.upto(r.t0, r.t1)) - Y(r.t0)} fill={Shade} />
      ))}
      {/* 버스 · Station */}
      <line x1={s.lanes[0].x - 22} y1={BusY} x2={W - 8} y2={BusY} stroke={Fg} strokeWidth={2} />
      {s.lanes.map((l, i) => (
        <g key={l.name}>
          <Txt x={l.x} y={22} t={l.name} size={13} />
          <rect x={l.x - (i === 0 ? 16 : 6)} y={BusY - (i === 0 ? 10 : 4)} width={i === 0 ? 32 : 12} height={i === 0 ? 20 : 8} rx={2} fill={i === 0 ? Dim : Link} />
          {l.end !== undefined && C.now(base) && <line x1={l.x} y1={BusY + (i === 0 ? 10 : 4)} x2={l.x} y2={Y(C.upto(base, l.end))} stroke={Fg} strokeWidth={1.5} />}
        </g>
      ))}
      {C.now(s.note.t) && <Txt x={s.note.x} y={Y(s.note.t) + 4} t={s.note.text} anchor={s.note.anchor} size={13} fade />}
      {s.msgs.filter((m) => C.now(m.t0)).map((m, i) => {
        const [Y0, Y1] = [Y(m.t0), Y(m.t1)]
        const P = C.part(m.t0, m.t1)
        const Mx = (m.from + m.to) / 2
        const My = (Y0 + Y1) / 2
        return (
          <g key={i}>
            <Arrow x0={m.from} y0={Y0} x1={m.to} y1={Y1} p={P} color={Fg} width={1.6} />
            {P >= 0.5 && (
              <g className={FadeInClass}>
                <rect x={Mx - 20} y={My - 10} width={40} height={20} fill={m.data ? Navy[3] : Yellow} stroke={Ink} strokeWidth={0.8} />
                <Txt x={Mx} y={My + 4.5} t={m.label} size={12.5} fill={Ink} halo={false} />
              </g>
            )}
          </g>
        )
      })}
    </Panel>
  )
}

// 장면마다 한 줄 설명 (본문 · 원본 그림에서, clock.k 순서)
export const SceneNotes = [
  'Select : Primary 는 보내고 싶을 때 보낸다',
  'Primary 가 SEL 로 이제부터 전송한다고 B 에게 알린다',
  'B 가 ACK 로 답한다',
  'Primary 가 B 에게 Data 를 보낸다',
  'B 가 Data 를 받고 ACK 를 보낸다',
  'Poll : Primary 가 A 에게 보낼 것이 있는지 Poll',
  'A 는 보낼 게 없어 NAK 를 보낸다',
  'Primary 가 B 에게 Poll',
  'B 는 보낼 게 있어 Data 를 보낸다',
  'Primary 가 Data 를 받고 ACK 를 보낸다',
  'Select 는 Primary 가, Poll 은 B 가 Data 를 보냈다',
]

export default function PollingSelect({ values }: VizProps) {
  const C = useClock(Marks, 0.9, values)
  return (
    <Shell size={Number(values.size) || 640} clock={C} notes={SceneNotes}>
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        <SideView s={Select} base={Base[0]} C={C} />
        <SideView s={Poll} base={Base[1]} C={C} />
      </div>
    </Shell>
  )
}
