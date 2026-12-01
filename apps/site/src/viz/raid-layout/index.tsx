// RAID 0 · 1 · 4 · 5 의 블록 배치 : 블록 두 개를 고르면 각 요청이 건드리는 디스크와 디스크별 I/O 횟수가 보인다
// 두 요청이 같은 디스크를 쓰면 서로 기다려야 한다 (RAID-4 의 패리티 디스크 병목, small-write 문제)
import { useEffect, useState } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { contrast, Role } from '../palette'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { blockCount, cells, conflicts, diskCount, load, rowCount, touches, type Level, type Op } from './layout'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyPoint: NavyPoint, navyText: NavyText } = Role

const W = 440
const CellW = 62
const CellH = 32
const GapX = 8
const GapY = 6
const Head = 36

type Labels = { read: string; write: string; disk: string; io: string; parallel: string; wait: string; reqA: string; reqB: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { read: L.read ?? '', write: L.write ?? '', disk: L.disk ?? '', io: L.io ?? '', parallel: L.parallel ?? '', wait: L.wait ?? '', reqA: L.reqA ?? '', reqB: L.reqB ?? '' }
}

const Levels: Level[] = [0, 1, 4, 5]
const levelOf = (s: unknown): Level => (s === 'RAID-0' ? 0 : s === 'RAID-1' ? 1 : s === 'RAID-5' ? 5 : 4)

function Btn({ on, label, onClick, color }: { on: boolean; label: string; onClick: () => void; color: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      style={{ boxSizing: 'border-box', minHeight: 44, padding: '0 14px', background: on ? color : 'none', border: `1px solid ${on ? color : Line}`, borderRadius: 10, color: on ? Role.onPoint : Fg, fontSize: 13, cursor: 'pointer', touchAction: 'manipulation' }}
    >
      {label}
    </button>
  )
}

export default function RaidLayout({ values }: VizProps) {
  const CfgLevel = levelOf(values.level)
  const CfgOp: Op = values.op === '읽기' ? 'read' : 'write'
  const CfgA = Math.round(Number(values.reqA ?? 1))
  const CfgB = Math.round(Number(values.reqB ?? 10))
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Size = Number(values.size) || 460
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()
  // 전환 : 눌렀을 때 칸 색 · 막대 높이가 서서히 바뀌고, 레벨을 바꾸면 새 배치가 나타난다
  const Ms = tweenMs(600, 1)
  const Tr = tween(Reduced, Ms)

  const [Lv, setLv] = useState<Level | null>(null)
  const [O, setO] = useState<Op | null>(null)
  const [Picks, setPicks] = useState<[number, number] | null>(null)
  // 다음에 바꿀 요청 (눌러 고를 때마다 A · B 번갈아)
  const [Slot, setSlot] = useState<0 | 1>(0)
  useEffect(() => setLv(null), [CfgLevel])
  useEffect(() => setO(null), [CfgOp])
  useEffect(() => {
    setPicks(null)
    setSlot(0)
  }, [CfgA, CfgB])

  const Level_ = Lv ?? CfgLevel
  const Op_ = O ?? CfgOp
  const N = blockCount(Level_)
  const [A, B] = (Picks ?? [CfgA, CfgB]).map((b) => ((b % N) + N) % N)
  const Reqs = [
    { b: A, op: Op_ },
    { b: B, op: Op_ },
  ]
  const Disks = diskCount(Level_)
  const Rows = rowCount(Level_)
  const Grid = cells(Level_)
  const Load = load(Level_, Reqs)
  const LoadA = load(Level_, [Reqs[0]])
  const LoadB = load(Level_, [Reqs[1]])
  const Clash = conflicts(Level_, Reqs)

  const GridW = Disks * CellW + (Disks - 1) * GapX
  const X0 = (W - GridW) / 2
  const cellX = (d: number) => X0 + d * (CellW + GapX)
  const cellY = (r: number) => Head + r * (CellH + GapY)
  const GridBottom = cellY(Rows) - GapY
  const BarTop = GridBottom + 26
  const BarMax = 40
  const MaxLoad = Math.max(4, ...Load)
  const H = BarTop + BarMax + 44

  const TouchA = touches(Level_, A, Op_)
  const TouchB = touches(Level_, B, Op_)
  const hit = (T: ReturnType<typeof touches>, d: number, r: number) => T.some((t) => t.disk === d && t.row === r)

  const pick = (b: number) => {
    const Next: [number, number] = Slot === 0 ? [b, B] : [A, b]
    setPicks(Next)
    setSlot(Slot === 0 ? 1 : 0)
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 10 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '10px 8px 4px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {Levels.map((l) => (
            <Btn key={l} on={Level_ === l} label={`RAID-${l}`} color={Primary} onClick={() => setLv(l)} />
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          <Btn on={Op_ === 'read'} label={Lab.read} color={NavyPoint} onClick={() => setO('read')} />
          <Btn on={Op_ === 'write'} label={Lab.write} color={NavyPoint} onClick={() => setO('write')} />
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`RAID-${Level_} : ${Lab.reqA} ${A} · ${Lab.reqB} ${B} → ${Clash.length ? Lab.wait : Lab.parallel}`} style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'manipulation' }}>
        {Array.from({ length: Disks }, (_, d) => (
          <text key={`h${d}`} x={cellX(d) + CellW / 2} y={Head - 12} fill={Clash.includes(d) ? Accent : Dim} fontSize={11} textAnchor="middle" fontWeight={Clash.includes(d) ? 700 : 400}>
            {`${Lab.disk} ${d}`}
          </text>
        ))}

        <style>{fadeInCss(Ms)}</style>
        <g key={`grid${Level_}`} className={FadeInClass}>
        {Grid.map((c) => {
          const IsA = c.kind !== 'parity' && Number(c.label) === A && (c.kind === 'data' || hit(TouchA, c.disk, c.row))
          const IsB = c.kind !== 'parity' && Number(c.label) === B && (c.kind === 'data' || hit(TouchB, c.disk, c.row))
          const TA = hit(TouchA, c.disk, c.row)
          const TB = hit(TouchB, c.disk, c.row)
          const Fill = IsA && TA ? Accent : IsB && TB ? NavyPoint : 'none'
          const Ink = IsA && TA ? OnAccent : IsB && TB ? NavyText : c.kind === 'parity' ? Primary : c.kind === 'mirror' ? Dim : Fg
          const Edge = TA ? Accent : TB ? NavyText : c.kind === 'parity' ? Primary : Line
          const Click = c.kind !== 'parity' ? () => pick(Number(c.label)) : undefined
          return (
            <g key={`${c.disk}:${c.row}`} onClick={Click} style={{ cursor: Click ? 'pointer' : 'default' }}>
              <rect x={cellX(c.disk)} y={cellY(c.row)} width={CellW} height={CellH} rx={6} strokeWidth={TA || TB ? 2.5 : 1} style={{ fill: Fill === 'none' ? 'transparent' : Fill, stroke: Edge, transition: Tr }} />
              <text x={cellX(c.disk) + CellW / 2} y={cellY(c.row) + CellH / 2 + 0.5} fill={Ink} fontSize={13} fontWeight={c.kind === 'parity' ? 600 : 400} textAnchor="middle" dominantBaseline="middle">
                {c.label}
              </text>
            </g>
          )
        })}
        </g>

        {/* 디스크마다 I/O 횟수 : A 요청 (포인트) 위에 B 요청 (남색) 을 쌓는다 */}
        {Array.from({ length: Disks }, (_, d) => {
          const Ha = (LoadA[d] / MaxLoad) * BarMax
          const Hb = (LoadB[d] / MaxLoad) * BarMax
          const Base = BarTop + BarMax
          // 막대는 최대 높이로 그려 두고 아래를 기준으로 늘린다 (A 위에 B 를 쌓는다)
          const bar = (h: number, lift: number, fill: string) => ({ fill, transformBox: 'fill-box' as const, transformOrigin: '50% 100%', transform: `translateY(${-lift}px) scaleY(${h / BarMax})`, transition: Tr })
          return (
            <g key={`l${d}`}>
              <line x1={cellX(d)} y1={Base} x2={cellX(d) + CellW} y2={Base} stroke={Line} strokeWidth={1} />
              <rect x={cellX(d) + 12} y={Base - BarMax} width={CellW - 24} height={BarMax} style={bar(Ha, 0, Accent)} />
              <rect x={cellX(d) + 12} y={Base - BarMax} width={CellW - 24} height={BarMax} style={bar(Hb, Ha, NavyPoint)} />
              <text x={cellX(d) + CellW / 2} y={Base + 15} fill={Clash.includes(d) ? Accent : Dim} fontSize={11} textAnchor="middle" fontWeight={Clash.includes(d) ? 700 : 400}>
                {`${Lab.io} ${Load[d]}`}
              </text>
            </g>
          )
        })}
        <text x={W - 16} y={H - 6} fill={Clash.length ? Accent : Dim} fontSize={12} textAnchor="end" fontWeight={600}>
          {Clash.length ? Lab.wait : Lab.parallel}
        </text>
        <g>
          <rect x={16} y={H - 17} width={10} height={10} fill={Accent} />
          <text x={30} y={H - 8} fill={Dim} fontSize={11}>{`${Lab.reqA} ${A}`}</text>
          <rect x={150} y={H - 17} width={10} height={10} fill={NavyPoint} />
          <text x={164} y={H - 8} fill={Dim} fontSize={11}>{`${Lab.reqB} ${B}`}</text>
        </g>
      </svg>
    </div>
  )
}
