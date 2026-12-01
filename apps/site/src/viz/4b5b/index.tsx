// 4B5B : 4 bit 를 넣으면 표에서 5 bit code 를 찾아 주고, 0 연속 길이를 입력과 비교한다
import { FadeInClass, fadeInCss } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import type { VizProps } from '../types'
import { DescLines, Mono, readBits, readLabels, useWaveScene, type Layout } from '../line-coding/WaveRows'
import { encode4b5b, maxZeroRun, Nibbles, splitNibbles } from './fourb'

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyPoint: Navy, navyText: NavyText } = Role

const Defaults = {
  inLabel: '4 bit',
  outLabel: '5 bit',
  run: '0 연속',
  front: '앞 둘 ✓',
  back: '뒤 셋 ✓',
  stream: '이어 붙이면',
  example: '예) 01001 ○ · 00111 ✕',
}

const W = 440
const Pad = 10
const RowH = 22
const TableTop = Pad + 4
const ColX = [Pad + 4, 226]
const ColW = 204
const CellW = 28
const CellH = 26
const StageX = 74
const InY = TableTop + 8 * RowH + 14
const OutY = InY + 40
const BracketY = OutY + CellH + 8
const DescY = BracketY + 38
const ExampleY = DescY + 18 + 26
const H = ExampleY + 22

// 가장 긴 0 연속 (처음 나오는 것) 의 칸 범위 [from, to)
function longestZeros(bits: string): [number, number] {
  let Best: [number, number] = [0, 0]
  let i = 0
  while (i < bits.length) {
    if (bits[i] !== '0') {
      i++
      continue
    }
    let j = i
    while (j < bits.length && bits[j] === '0') j++
    if (j - i > Best[1] - Best[0]) Best = [i, j]
    i = j
  }
  return Best
}

export default function FourBFiveB({ values }: VizProps) {
  const Nibs = splitNibbles(readBits(values.input, 16))
  const Lab = readLabels(values.labels, Defaults)
  const ShowCond = values['show-cond'] !== false
  const S = useWaveScene(values, Nibs.length)
  if (Nibs.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const k = S.k
  const Nib = Nibs[k]
  const Code = encode4b5b(Nib)
  const Used = new Set(Nibs.slice(0, k + 1))
  const Row = Nibbles.indexOf(Nib)
  const [RC, RR] = [Math.floor(Row / 8), Row % 8]
  // 지금까지 이어 붙인 입력과 부호의 0 연속
  const SoFarIn = Nibs.slice(0, k + 1).join('')
  const SoFarOut = Nibs.slice(0, k + 1).map(encode4b5b).join('')
  const Lines = [`${Lab.run} : ${maxZeroRun(Nib)} → ${maxZeroRun(Code)}`]
  if (Nibs.length > 1) Lines.push(`${Lab.stream} ${Lab.run} : ${maxZeroRun(SoFarIn)} → ${maxZeroRun(SoFarOut)}`)
  // 설명 줄 위치만 쓰는 배치
  const L = { W, DescY } as Layout

  const cells = (bits: string, y: number) => {
    const [a, b] = longestZeros(bits)
    return bits.split('').map((c, i) => {
      const Zero = i >= a && i < b
      return (
        <g key={i}>
          <rect x={StageX + i * CellW} y={y} width={CellW - 4} height={CellH} rx={4} fill="none" strokeWidth={Zero ? 2 : 1} style={{ stroke: Zero ? Point : Primary, transition: S.T }} />
          <text x={StageX + i * CellW + (CellW - 4) / 2} y={y + CellH / 2} fontSize={14} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Zero ? Point : Fg, transition: S.T }}>
            {c}
          </text>
        </g>
      )
    })
  }

  const Group = (from: number, to: number, label: string) => {
    const x1 = StageX + from * CellW
    const x2 = StageX + to * CellW - 4
    return (
      <g>
        <path d={`M${x1} ${BracketY - 3}V${BracketY}H${x2}V${BracketY - 3}`} fill="none" stroke={Navy} strokeWidth={1.5} />
        <text x={(x1 + x2) / 2} y={BracketY + 14} fill={NavyText} fontSize={11} textAnchor="middle" dominantBaseline="middle">
          {label}
        </text>
      </g>
    )
  }

  return (
    <div style={{ width: `min(${S.Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`4B5B 표 : ${Nibs.join(' ')} 를 ${Nibs.map(encode4b5b).join(' ')} 로`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(S.Ms)}</style>

        {/* 지금 찾은 줄 */}
        <rect x={0} y={0} width={ColW} height={RowH} rx={4} fill={Navy} opacity={0.25} style={{ transform: `translate(${ColX[RC] - 6}px, ${TableTop + RR * RowH}px)`, transition: S.T }} />
        {Nibbles.map((n, i) => {
          const IsNow = i === Row
          const x = ColX[Math.floor(i / 8)]
          const y = TableTop + (i % 8) * RowH + RowH / 2
          return (
            <text key={n} x={x} y={y} fontSize={14} fontFamily={Mono} fontWeight={IsNow ? 700 : 400} dominantBaseline="middle" style={{ fill: IsNow ? Point : Used.has(n) ? Fg : Dim, transition: S.T }}>
              {n} → {encode4b5b(n)}
            </text>
          )
        })}
        <line x1={W / 2} x2={W / 2} y1={TableTop} y2={TableTop + 8 * RowH} stroke={Line} strokeWidth={1} />

        {/* 입력 4 bit -> 5 bit */}
        <text x={Pad} y={InY + CellH / 2} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.inLabel}
        </text>
        <text x={Pad} y={OutY + CellH / 2} fill={Fg} fontSize={12} fontWeight={700} dominantBaseline="middle">
          {Lab.outLabel}
        </text>
        <g key={`c${k}`} className={FadeInClass}>
          {cells(Nib, InY)}
          {cells(Code, OutY)}
        </g>
        <text x={StageX + 5 * CellW + 8} y={InY + CellH / 2} fill={Dim} fontSize={12} dominantBaseline="middle">
          {Lab.run} {maxZeroRun(Nib)}
        </text>
        <text x={StageX + 5 * CellW + 8} y={OutY + CellH / 2} fill={Fg} fontSize={12} dominantBaseline="middle">
          {Lab.run} {maxZeroRun(Code)}
        </text>
        {ShowCond && (
          <>
            {Group(0, 2, Lab.front)}
            {Group(2, 5, Lab.back)}
          </>
        )}

        <DescLines L={L} Lines={Lines} k={k} />
        <text x={W / 2} y={ExampleY} fill={Dim} fontSize={12} textAnchor="middle" dominantBaseline="middle">
          {Lab.example}
        </text>
      </svg>
      <StepControls k={k} last={S.LastIdx} playing={S.Steps.playing} dispatch={S.Steps.dispatch} accent={Primary} />
    </div>
  )
}
