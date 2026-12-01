// B8ZS : AMI 파형에서 0 8개가 000VB0VB 로 바뀌는 모습 (위 AMI, 아래 B8ZS, 바뀐 칸은 노랑)
import { fadeInCss } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import type { VizProps } from '../types'
import { b8zs } from '../line-coding/multi'
import { DescLines, readBits, readLabels, ScrambleMarks, WaveFrame, WaveRow, waveLayout, useWaveScene } from '../line-coding/WaveRows'

const { bg: Bg, primary: Primary } = Role

const Defaults = {
  ami: 'AMI',
  row: 'B8ZS',
  rule: '00000000 → 000VB0VB',
  v: 'V : AMI 규칙 위반 → 전 신호 그대로',
  b: 'B : 원래 rule 대로',
  zero: '0 → 0V',
  one: 'AMI 규칙',
}

const Ticks = [
  { v: 1, text: '+V' },
  { v: -1, text: '-V' },
]
const Unit = 14
const RowH = 64

export default function B8zsViz({ values }: VizProps) {
  const Bits = readBits(values.input, 16)
  const Lab = readLabels(values.labels, Defaults)
  const ShowAmi = values['show-ami'] !== false
  const R = b8zs(Bits)
  const S = useWaveScene(values, Bits.length)
  if (Bits.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const L = waveLayout(Bits.length, ShowAmi ? [RowH, RowH] : [RowH])
  const k = S.k
  const OutMid = L.Mids[ShowAmi ? 1 : 0]
  // 지금 칸 설명 : 치환 안이면 000VB0VB 의 몇 번째인지, 아니면 AMI 규칙
  const Sub = R.Subs.find((s) => k >= s.at && k < s.at + s.len)
  let Lines: string[]
  if (Sub) {
    const c = Sub.Symbols[k - Sub.at]
    Lines = [Lab.rule, c === 'V' ? Lab.v : c === 'B' ? Lab.b : Lab.zero]
  } else Lines = [Bits[k] === '0' ? Lab.zero : `${Bits[k]} → ${R.Out[k] > 0 ? '+V' : '-V'} (${Lab.one})`]

  return (
    <div style={{ width: `min(${S.Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${L.W} ${L.H}`} role="img" aria-label={`bit ${Bits} 의 B8ZS 파형`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(S.Ms)}</style>
        <WaveFrame L={L} Heads={Bits.split('')} k={k} T={S.T} ClipId={S.ClipId} />
        {ShowAmi && <WaveRow L={L} Wave={R.Ami} Mid={L.Mids[0]} Unit={Unit} Ticks={Ticks} name={Lab.ami} ClipId={S.ClipId} color={Primary} />}
        <WaveRow L={L} Wave={R.Out} Mid={OutMid} Unit={Unit} Ticks={Ticks} name={Lab.row} ClipId={S.ClipId} color={Primary} width={2.5} bold />
        <ScrambleMarks L={L} Out={R.Out} Subs={R.Subs} Marks={R.Marks} Mid={OutMid} Unit={Unit} ClipId={S.ClipId} />
        <DescLines L={L} Lines={Lines} k={k} accent={!!Sub} />
      </svg>
      <StepControls k={k} last={S.LastIdx} playing={S.Steps.playing} dispatch={S.Steps.dispatch} accent={Primary} />
    </div>
  )
}
