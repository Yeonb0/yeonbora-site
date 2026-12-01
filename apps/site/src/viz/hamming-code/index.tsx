// Hamming (7, 4) : check bit 를 누르면 덮는 위치가 켜지고, bit 하나를 뒤집으면 syndrome 이 위치를 짚는다
import { useEffect, useState, type CSSProperties } from 'react'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { CheckPos, covered, DataPos, encode, flip, syndrome, syndromeBits } from './hamming'

const CW = 42
const Pitch = 46
const LM = 40
const W = 400
const YLabel = 14
const YCell = 22
const YBin = 80
const YMat = 98
const MRow = 28
const Mono = 'ui-monospace, monospace'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyText: NavyText } = Role

type Labels = { encode: string; error: string; fix: string; reset: string; hintEncode: string; hintError: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { encode: L.encode ?? '', error: L.error ?? '', fix: L.fix ?? '', reset: L.reset ?? '', hintEncode: L.hintEncode ?? '', hintError: L.hintError ?? '' }
}

const cellX = (p: number) => LM + (p - 1) * Pitch
const typeName = (p: number) => (CheckPos.includes(p) ? `C${p}` : `D${p}`)

function Btn({ label, onClick, disabled, active }: { label: string; onClick: () => void; disabled?: boolean; active?: boolean }) {
  const S: CSSProperties = { boxSizing: 'border-box', minWidth: 64, height: 44, minHeight: 44, padding: '0 14px', background: active ? Deep : 'none', border: `1px solid ${active ? Primary : Line}`, borderRadius: 10, color: Fg, fontSize: 14, opacity: disabled ? 0.35 : 1, cursor: disabled ? 'default' : 'pointer', touchAction: 'manipulation' }
  return (
    <button type="button" aria-pressed={active} disabled={disabled} onClick={onClick} style={S}>
      {label}
    </button>
  )
}

export default function HammingCode({ values }: VizProps) {
  const Raw = String(values.data ?? '')
  const Data0 = /^[01]{4}$/.test(Raw) ? Raw : '1011'
  const Start = values.mode === '오류 찾기' ? 'error' : 'encode'
  const Size = Number(values.size) || 480
  const Lab = readLabels(values.labels)

  const [Mode, setMode] = useState<'encode' | 'error'>(Start)
  const [Data, setData] = useState(Data0)
  const [Sel, setSel] = useState(0)
  const [Flips, setFlips] = useState<number[]>([])
  useEffect(() => {
    setMode(Start)
    setData(Data0)
    setSel(0)
    setFlips([])
  }, [Start, Data0])

  const Sent = encode(Data)
  const Word = Mode === 'error' ? Flips.reduce(flip, Sent) : Sent
  const Pos = Mode === 'error' ? syndrome(Word) : 0
  const Bits = syndromeBits(Word)
  const Cover = Mode === 'encode' && Sel ? covered(Sel) : []

  const tapCell = (p: number) => {
    if (Mode === 'error') setFlips((F) => (F.includes(p) ? F.filter((x) => x !== p) : [...F, p]))
    else if (CheckPos.includes(p)) setSel((S) => (S === p ? 0 : p))
    else setData((D) => D.slice(0, DataPos.indexOf(p)) + (D[DataPos.indexOf(p)] === '1' ? '0' : '1') + D.slice(DataPos.indexOf(p) + 1))
  }
  const go = (m: 'encode' | 'error') => {
    setMode(m)
    setSel(0)
    setFlips([])
  }

  // 설명 두 줄
  const Lines = ((): [string, string] => {
    if (Mode === 'encode') {
      if (!Sel) return [`data D3 D5 D6 D7 = ${Data}`, Lab.hintEncode]
      const Ps = covered(Sel)
      const Vs = Ps.map((p) => Sent[p - 1])
      const Ones = Vs.filter((v) => v === '1').length
      return [`C${Sel} = ${Ps.map((p) => `D${p}`).join(' ⊕ ')} = ${Vs.join(' ⊕ ')}`, `1 이 ${Ones} 개 (${Ones % 2 ? '홀수' : '짝수'}) → ${Sent[Sel - 1]}`]
    }
    const Head = `syndrome ${Bits[2]}${Bits[1]}${Bits[0]} = ${Pos}`
    if (Flips.length === 0) return [Head, Lab.hintError]
    if (Pos === 0) return [Head, '오류를 발견하지 못함']
    if (Flips.length === 1) return [Head, `${Pos} 번 bit 오류 → 뒤집어 교정`]
    return [Head, '오류는 검출, 교정은 1-bit 만 가능']
  })()

  const H = 240
  const Btns: CSSProperties = { display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, padding: '10px 8px 4px' }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Hamming (7, 4) code ${Word}. ${Lines[0]}. ${Lines[1]}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        {[1, 2, 3, 4, 5, 6, 7].map((p) => {
          const Check = CheckPos.includes(p)
          const IsSel = Mode === 'encode' && Sel === p
          const IsCover = Cover.includes(p)
          const IsFlip = Mode === 'error' && Flips.includes(p)
          const Hint = Mode === 'error' ? '뒤집기' : Check ? '덮는 위치 보기' : 'bit 바꾸기'
          return (
            <g key={p} role="button" tabIndex={0} aria-label={`${typeName(p)} ${Word[p - 1]} ${Hint}`} style={{ cursor: 'pointer', outline: 'none' }} onClick={() => tapCell(p)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tapCell(p))}>
              <rect x={cellX(p) - 2} y={YLabel - 12} width={CW + 4} height={YBin - YLabel + 18} fill="transparent" />
              <text x={cellX(p) + CW / 2} y={YLabel} fill={Check ? NavyText : Dim} fontSize={12} textAnchor="middle" dominantBaseline="middle">
                {typeName(p)}
              </text>
              <rect x={cellX(p)} y={YCell} width={CW} height={CW} rx={6} strokeWidth={IsSel || IsCover || IsFlip ? 2.5 : 1} strokeDasharray={Check && !IsSel && !IsCover ? '4 3' : undefined} style={{ fill: IsSel ? Point : IsFlip ? Deep : 'transparent', stroke: IsSel ? Point : IsCover ? NavyText : IsFlip ? Primary : Check ? Primary : Line }} />
              <text x={cellX(p) + CW / 2} y={YCell + CW / 2 + 1} fill={IsSel ? OnPoint : Fg} fontSize={18} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {Word[p - 1]}
              </text>
              <text x={cellX(p) + CW / 2} y={YBin} fill={Dim} fontSize={12} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle">
                {p.toString(2).padStart(3, '0')}
              </text>
              {Mode === 'error' && Pos === p && <rect x={cellX(p) - 4} y={YCell - 4} width={CW + 8} height={CW + 8} rx={9} fill="none" stroke={Point} strokeWidth={2.5} />}
            </g>
          )
        })}

        {/* check bit 가 덮는 위치 표 : 한 줄이 check bit 하나 */}
        {CheckPos.map((c, r) => {
          const Y = YMat + r * MRow + MRow / 2
          const On = Mode === 'encode' && Sel === c
          const S = Bits[r]
          return (
            <g key={c} role={Mode === 'encode' ? 'button' : undefined} tabIndex={Mode === 'encode' ? 0 : undefined} aria-label={Mode === 'encode' ? `C${c} 덮는 위치 보기` : undefined} style={{ cursor: Mode === 'encode' ? 'pointer' : 'default', outline: 'none' }} onClick={() => Mode === 'encode' && setSel((x) => (x === c ? 0 : c))} onKeyDown={(e) => Mode === 'encode' && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSel((x) => (x === c ? 0 : c)))}>
              <rect x={4} y={Y - MRow / 2 + 1} width={W - 8} height={MRow - 2} rx={6} fill="transparent" strokeWidth={On ? 2 : 0} style={{ stroke: On ? NavyText : 'transparent' }} />
              <text x={12} y={Y} fill={On ? NavyText : Dim} fontSize={12} dominantBaseline="middle">
                C{c}
              </text>
              {[1, 2, 3, 4, 5, 6, 7].map((p) =>
                p === c ? (
                  <circle key={p} cx={cellX(p) + CW / 2} cy={Y} r={6} fill="none" stroke={Primary} strokeWidth={1.5} />
                ) : (p & c) !== 0 ? (
                  <circle key={p} cx={cellX(p) + CW / 2} cy={Y} r={5} style={{ fill: On ? NavyText : Primary }} />
                ) : null,
              )}
              <text x={LM + 7 * Pitch + 8} y={Y} fill={Mode === 'error' ? (S ? Point : Dim) : Fg} fontSize={13} fontFamily={Mono} dominantBaseline="middle">
                {Mode === 'error' ? `s${c}=${S}` : `=${Sent[c - 1]}`}
              </text>
            </g>
          )
        })}

        <text x={W / 2} y={204} fill={Fg} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Lines[0]}
        </text>
        <text x={W / 2} y={226} fill={Mode === 'error' && Pos > 0 ? Point : NavyText} fontSize={14} textAnchor="middle" dominantBaseline="middle">
          {Lines[1]}
        </text>
      </svg>
      <div style={Btns}>
        <Btn label={Lab.encode} active={Mode === 'encode'} onClick={() => go('encode')} />
        <Btn label={Lab.error} active={Mode === 'error'} onClick={() => go('error')} />
        {Mode === 'error' && <Btn label={Lab.fix} disabled={Pos === 0} onClick={() => setFlips((F) => (F.includes(Pos) ? F.filter((x) => x !== Pos) : [...F, Pos]))} />}
        <Btn label={Lab.reset} disabled={Mode === 'error' ? Flips.length === 0 : Data === Data0 && Sel === 0} onClick={() => (Mode === 'error' ? setFlips([]) : (setData(Data0), setSel(0)))} />
      </div>
    </div>
  )
}
