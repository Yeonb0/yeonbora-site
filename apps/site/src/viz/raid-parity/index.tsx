// RAID-4 패리티 : 디스크 하나가 고장나면 나머지 디스크와 패리티를 XOR 해 복구하고, 블록 하나를 쓰면 옛 패리티로 새 패리티를 만든다
// 디스크는 세로 줄, 비트는 가로 행이라 한 행이 그대로 XOR 식이 된다
import { useEffect, useMemo, useState } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { contrast, Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { parityOf, recoverFrames, smallWriteFrames, xorBits } from './parity'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyText: NavyText } = Role

const W = 440
const PadX = 24
const ColW = 64
const Gap = 14
const RowH = 30
const Head = 44
const StepMs = 900
const HoldMs = 2200

type Labels = { recover: string; write: string; disk: string; parity: string; failed: string; io: string; compute: string; computeWrite: string; read: string; writeStage: string }
const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { recover: L.recover ?? '', write: L.write ?? '', disk: L.disk ?? '', parity: L.parity ?? '', failed: L.failed ?? '', io: L.io ?? '', compute: L.compute ?? '', computeWrite: L.computeWrite ?? '', read: L.read ?? '', writeStage: L.writeStage ?? '' }
}

const Bits = /^[01]+$/
const parseBlocks = (t: string): string[] | null => {
  const B = t.split(/[\s,]+/).filter(Boolean)
  return B.length === 4 && B.every((b) => Bits.test(b) && b.length === B[0].length && b.length <= 6) ? B : null
}

type Mode = 'recover' | 'write'

function Btn({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      style={{ boxSizing: 'border-box', minHeight: 44, padding: '0 14px', background: on ? Primary : 'none', border: `1px solid ${on ? Primary : Line}`, borderRadius: 10, color: on ? Role.onPoint : Fg, fontSize: 13, cursor: 'pointer', touchAction: 'manipulation' }}
    >
      {label}
    </button>
  )
}

export default function RaidParity({ values }: VizProps) {
  const Data = useMemo(() => parseBlocks(String(values.blocks ?? '')) ?? ['1011', '0100', '1110', '0010'], [values.blocks])
  const Len = Data[0].length
  const CfgMode: Mode = values.mode === '작은 쓰기' ? 'write' : 'recover'
  const CfgDisk = Math.min(Math.max(Math.round(Number(values.disk ?? 2)), 0), 3)
  const NewRaw = String(values.newBlock ?? '')
  // 새 블록 : 길이가 맞지 않으면 모든 비트를 뒤집은 값
  const NewBlock = Bits.test(NewRaw) && NewRaw.length === Len ? NewRaw : Data[CfgDisk].replace(/./g, (c) => (c === '1' ? '0' : '1'))
  const Speed = Number(values.speed) || 1
  const Accent = String(values.accent ?? Role.point)
  const OnAccent = contrast(Accent, Role.onPoint) >= contrast(Accent, Fg) ? Role.onPoint : Fg
  const Size = Number(values.size) || 460
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const [PickMode, setPickMode] = useState<Mode | null>(null)
  const [PickDisk, setPickDisk] = useState<number | null>(null)
  useEffect(() => setPickMode(null), [CfgMode])
  useEffect(() => setPickDisk(null), [CfgDisk])
  const Mode_ = PickMode ?? CfgMode
  const Disk = PickDisk ?? CfgDisk
  // 쓸 때 새 블록은 고른 디스크마다 모든 비트를 뒤집은 값 (설정 값은 처음 고른 디스크에만 쓴다)
  const NewFor = PickDisk === null || PickDisk === CfgDisk ? NewBlock : Data[Disk].replace(/./g, (c) => (c === '1' ? '0' : '1'))

  const RFrames = useMemo(() => recoverFrames(Data, Disk), [Data, Disk])
  const WFrames = useMemo(() => smallWriteFrames(Data, Disk, NewFor), [Data, Disk, NewFor])
  const Count = Mode_ === 'recover' ? RFrames.length : WFrames.length
  const Steps = useSteps(Count, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const Last = Count - 1
  const k = Math.min(Steps.k, Last)

  const replay = () => Steps.dispatch({ type: 'replay' })
  // 장면 사이 전환 : 강조 띠는 행 사이를 미끄러지고, 복구된 비트 · 식은 나타나고, 테두리 색은 서서히 바뀐다
  const Ms = tweenMs(StepMs, Speed)
  const Tr = tween(Reduced, Ms)
  const X = (c: number) => PadX + c * (ColW + Gap)
  const Cols = 5
  const BoxH = Len * RowH + 10
  const H = Head + BoxH + 136

  // 장면마다 보이는 값
  let Cells: string[][] = []
  let Parity = ''
  let FailedCol = -1
  let HotRow = -1
  let HotCols: number[] = []
  let Eq: string[] = []
  let Io: number | null = null
  let Note = ''
  let Changed = new Set<string>()
  if (Mode_ === 'recover') {
    const F = RFrames[k]
    Cells = F.data.map((d) => d.split(''))
    Parity = F.parity
    FailedCol = F.failed
    HotRow = k >= 2 ? F.done - 1 : -1
    HotCols = k >= 2 ? [0, 1, 2, 3, 4] : []
    Eq = F.eq ? [F.eq] : []
    Note = k === 1 ? Lab.failed : k >= 2 ? Lab.compute : ''
    // 이번에 복구한 비트만 포인트 색
    if (k >= 2) Changed = new Set([`${Disk}:${F.done - 1}`])
  } else {
    const F = WFrames[k]
    Cells = F.data.map((d) => d.split(''))
    Parity = F.parity
    Io = F.io
    HotCols = F.stage === 'read' || F.stage === 'compute' ? [Disk, 4] : F.stage === 'write' ? [Disk, 4] : []
    Note = F.stage === 'read' ? Lab.read : F.stage === 'compute' ? Lab.computeWrite : F.stage === 'write' ? Lab.writeStage : ''
    if (F.stage === 'compute' || F.stage === 'write') {
      // 비트마다 : 옛 데이터 ⊕ 새 데이터 ⊕ 옛 패리티 = 새 패리티
      Eq = Array.from({ length: Len }, (_, b) => `${F.old!.c[b]} ⊕ ${F.next!.c[b]} ⊕ ${F.old!.p[b]} = ${xorBits(F.old!.c[b], F.next!.c[b], F.old!.p[b])}`)
    }
    if (F.stage === 'write') {
      for (let b = 0; b < Len; b++) {
        if (F.old!.c[b] !== F.next!.c[b]) Changed.add(`${Disk}:${b}`)
        if (F.old!.p[b] !== F.next!.p[b]) Changed.add(`4:${b}`)
      }
    }
  }

  const Col = (c: number) => (c === 4 ? Parity.split('') : Cells[c])
  const Title = (c: number) => (c === 4 ? Lab.parity : `${Lab.disk} ${c}`)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', padding: '10px 8px 4px' }}>
        <Btn on={Mode_ === 'recover'} label={Lab.recover} onClick={() => { setPickMode('recover'); replay() }} />
        <Btn on={Mode_ === 'write'} label={Lab.write} onClick={() => { setPickMode('write'); replay() }} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Mode_ === 'recover' ? Lab.recover : Lab.write} : ${Data.join(' · ')} → ${parityOf(Data)}`} style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'manipulation' }}>
        <style>{fadeInCss(Ms)}</style>
        <rect x={X(0) - 6} y={Head + 5} width={X(4) + ColW - X(0) + 12} height={RowH} rx={6} fill="none" strokeWidth={2} style={{ stroke: NavyText, opacity: HotRow >= 0 ? 1 : 0, transform: `translateY(${Math.max(HotRow, 0) * RowH}px)`, transition: Tr }} />
        {Array.from({ length: Cols }, (_, c) => {
          const IsFailed = c === FailedCol
          const IsHot = HotCols.includes(c)
          const Selectable = c < 4
          return (
            <g key={`c${c}`} onClick={Selectable ? () => { setPickDisk(c); replay() } : undefined} style={{ cursor: Selectable ? 'pointer' : 'default' }}>
              <text x={X(c) + ColW / 2} y={Head - 12} fill={c === Disk && c < 4 ? NavyText : Dim} fontSize={12} textAnchor="middle" fontWeight={c === Disk && c < 4 ? 600 : 400}>
                {Title(c)}
              </text>
              <rect x={X(c)} y={Head} width={ColW} height={BoxH} rx={10} fill="none" strokeWidth={IsHot ? 2 : 1} strokeDasharray={IsFailed ? '5 4' : undefined} style={{ stroke: IsHot ? NavyText : c === 4 ? Primary : Line, opacity: IsFailed ? 0.8 : 1, transition: Tr }} />
              {Col(c).map((v, b) => {
                const Hit = Changed.has(`${c}:${b}`)
                return (
                  <g key={`b${b}`}>
                    <rect x={X(c) + 14} y={Head + 8 + b * RowH} width={ColW - 28} height={RowH - 6} rx={5} style={{ fill: Accent, opacity: Hit ? 1 : 0, transition: Tr }} />
                    <text key={`${v}${Hit}`} className={Hit ? FadeInClass : undefined} x={X(c) + ColW / 2} y={Head + 5 + b * RowH + RowH / 2} fill={Hit ? OnAccent : v === '?' ? Dim : Fg} fontSize={16} fontFamily="ui-monospace, monospace" textAnchor="middle" dominantBaseline="middle">
                      {v}
                    </text>
                  </g>
                )
              })}
              {IsFailed ? (
                <text x={X(c) + ColW / 2} y={Head + BoxH + 18} fill={Dim} fontSize={18} textAnchor="middle">
                  ×
                </text>
              ) : null}
            </g>
          )
        })}

        <text key={`n${k}${Note}`} className={FadeInClass} x={W / 2} y={Head + BoxH + 44} fill={Fg} fontSize={13} textAnchor="middle" fontWeight={600}>
          {Note}
        </text>
        {Eq.map((e, i) => (
          <text key={`e${k}-${i}`} className={FadeInClass} x={W / 2} y={Head + BoxH + 64 + i * (Mode_ === 'recover' ? 15 : 17)} fill={Mode_ === 'recover' ? NavyText : Fg} fontSize={Mode_ === 'recover' ? 14 : 12} fontFamily="ui-monospace, monospace" textAnchor="middle">
            {e}
          </text>
        ))}
        {Io !== null ? (
          <text x={W - PadX} y={18} fill={Fg} fontSize={13} textAnchor="end" fontWeight={600}>
            {`${Lab.io} ${Io}`}
          </text>
        ) : null}
      </svg>
      <StepControls k={k} last={Last} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
