// 2차원 parity : bit 를 눌러 뒤집으면 어긋난 행 · 열 parity 가 켜지고, 4-bit 사각형 오류는 모두 맞아 버린다
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { check2d, encode2d, type Cell, type Verdict } from './parity'

const CW = 36
const Pitch = 40
const Pad = 16
const SepGap = 8
const Mono = 'ui-monospace, monospace'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

type Labels = { ok: string; fixable: string; detected: string; missed: string; hint: string; one: string; rect: string; fix: string; reset: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { ok: L.ok ?? '', fixable: L.fixable ?? '', detected: L.detected ?? '', missed: L.missed ?? '', hint: L.hint ?? '', one: L.one ?? '', rect: L.rect ?? '', fix: L.fix ?? '', reset: L.reset ?? '' }
}

function Btn({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  const S: CSSProperties = { boxSizing: 'border-box', minWidth: 64, height: 44, minHeight: 44, padding: '0 14px', background: 'none', border: `1px solid ${Line}`, borderRadius: 10, color: Fg, fontSize: 14, opacity: disabled ? 0.35 : 1, cursor: disabled ? 'default' : 'pointer', touchAction: 'manipulation' }
  return (
    <button type="button" disabled={disabled} onClick={onClick} style={S}>
      {label}
    </button>
  )
}

const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1]

export default function Parity2d({ values }: VizProps) {
  const Text = String(values.data ?? '')
  const Size = Number(values.size) || 440
  const Lab = readLabels(values.labels)

  // data 는 행 2 개 이상, 한 행 3 bit 이상
  const Block = useMemo(() => {
    try {
      const Rows = Text.split(/[\s,]+/).filter(Boolean)
      if (Rows.length < 2 || Rows[0].length < 3) return null
      return encode2d(Rows)
    } catch {
      return null
    }
  }, [Text])

  const [Flips, setFlips] = useState<Cell[]>([])
  useEffect(() => setFlips([]), [Block])

  if (!Block) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const R = Block.length - 1
  const C = Block[0].length - 1
  const Res = check2d(Block, Flips)
  const X0 = Pad
  const cellX = (c: number) => X0 + c * Pitch + (c === C ? SepGap : 0)
  const cellY = (r: number) => Pad + r * Pitch + (r === R ? SepGap : 0)
  const W = cellX(C) + CW + Pad
  const GridBottom = cellY(R) + CW
  const H = GridBottom + 40

  const toggle = (r: number, c: number) => setFlips((F) => (F.some((f) => same(f, [r, c])) ? F.filter((f) => !same(f, [r, c])) : [...F, [r, c]]))
  const Changed = (r: number, c: number) => Flips.filter((f) => same(f, [r, c])).length % 2 === 1
  const Rect: Cell[] = [[0, 1], [0, C - 1], [R - 1, 1], [R - 1, C - 1]]

  const Msg: Record<Verdict, string> = { ok: Flips.length ? Lab.ok : Lab.hint, fixable: Lab.fixable, detected: Lab.detected, missed: Lab.missed }
  const MsgColor = Res.verdict === 'missed' ? Point : Res.verdict === 'ok' ? Dim : NavyText

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`2차원 parity ${R} × ${C}. ${Msg[Res.verdict]}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        {/* data 와 parity 를 가르는 선 */}
        <line x1={cellX(C) - SepGap / 2 - 2} y1={cellY(0) - 4} x2={cellX(C) - SepGap / 2 - 2} y2={GridBottom + 4} stroke={Line} strokeWidth={1.5} />
        <line x1={cellX(0) - 4} y1={cellY(R) - SepGap / 2 - 2} x2={cellX(C) + CW + 4} y2={cellY(R) - SepGap / 2 - 2} stroke={Line} strokeWidth={1.5} />

        {Block.map((Row, r) =>
          Row.map((b, c) => {
            const Parity = r === R || c === C
            const Flipped = Changed(r, c)
            const Bad = (r === R || c === C) && ((c === C && Res.BadRows.includes(r)) || (r === R && Res.BadCols.includes(c)))
            const Located = Res.at && same(Res.at, [r, c])
            const Now = Res.Received[r][c]
            return (
              <g key={`${r}-${c}`} role="button" tabIndex={0} aria-label={`${r + 1} 행 ${c + 1} 열 ${Now} 뒤집기`} style={{ cursor: 'pointer', outline: 'none' }} onClick={() => toggle(r, c)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle(r, c))}>
                <rect x={cellX(c)} y={cellY(r)} width={CW} height={CW} rx={5} strokeWidth={Flipped ? 2.5 : 1} strokeDasharray={Parity && !Flipped ? '4 3' : undefined} style={{ fill: Bad ? Point : Flipped ? Deep : 'transparent', stroke: Flipped ? NavyText : Parity ? Primary : Line, transition: 'fill 200ms ease-in-out' }} />
                <text x={cellX(c) + CW / 2} y={cellY(r) + CW / 2 + 1} fontSize={17} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Bad ? OnPoint : Fg }}>
                  {Now}
                </text>
                {Located && <rect x={cellX(c) - 4} y={cellY(r) - 4} width={CW + 8} height={CW + 8} rx={8} fill="none" stroke={Point} strokeWidth={2.5} />}
              </g>
            )
          }),
        )}

        <text x={W / 2} y={GridBottom + 26} fill={MsgColor} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Msg[Res.verdict]}
        </text>
      </svg>
      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, padding: '10px 8px 4px' }}>
        <Btn label={Lab.one} onClick={() => setFlips([[1, 2]])} />
        <Btn label={Lab.rect} disabled={R < 2 || C < 3} onClick={() => setFlips(Rect)} />
        <Btn label={Lab.fix} disabled={Res.verdict !== 'fixable'} onClick={() => Res.at && toggle(Res.at[0], Res.at[1])} />
        <Btn label={Lab.reset} disabled={Flips.length === 0} onClick={() => setFlips([])} />
      </div>
    </div>
  )
}
