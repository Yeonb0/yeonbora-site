// HDB3 : AMI 파형에서 0 4개가 직전 V 이후 1 의 홀짝에 따라 000V · B00V 로 바뀌는 모습 (위 AMI, 아래 HDB3, 바뀐 칸은 노랑)
import { fadeInCss } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import type { VizProps } from '../types'
import { hdb3 } from '../line-coding/multi'
import { DescLines, readBits, readLabels, ScrambleMarks, WaveFrame, WaveRow, waveLayout, useWaveScene } from '../line-coding/WaveRows'

const { bg: Bg, primary: Primary } = Role

const Defaults = {
  ami: 'AMI',
  row: 'HDB3',
  afterV: '직전 V 이후 1',
  odd: '홀수',
  even: '짝수',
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
// 홀짝 글자 자리를 위해 아래 행을 조금 더 높게
const OutRowH = 78

export default function Hdb3Viz({ values }: VizProps) {
  const Bits = readBits(values.input, 16)
  const Lab = readLabels(values.labels, Defaults)
  const ShowAmi = values['show-ami'] !== false
  const R = hdb3(Bits)
  const S = useWaveScene(values, Bits.length)
  if (Bits.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const L = waveLayout(Bits.length, ShowAmi ? [RowH, OutRowH] : [OutRowH])
  const k = S.k
  const OutMid = L.Mids[ShowAmi ? 1 : 0]
  // 지금 칸 설명 : 치환 안이면 1 의 개수 홀짝과 바뀐 꼴, 아니면 AMI 규칙
  const Sub = R.Subs.find((s) => k >= s.at && k < s.at + s.len)
  let Lines: string[]
  if (Sub) {
    const c = Sub.Symbols[k - Sub.at]
    Lines = [`${Lab.afterV} : ${Sub.ones}개 (${Lab[Sub.parity ?? 'even']}) → ${Sub.Symbols}`, c === 'V' ? Lab.v : c === 'B' ? Lab.b : Lab.zero]
  } else Lines = [Bits[k] === '0' ? Lab.zero : `${Bits[k]} → ${R.Out[k] > 0 ? '+V' : '-V'} (${Lab.one})`]

  return (
    <div style={{ width: `min(${S.Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${L.W} ${L.H}`} role="img" aria-label={`bit ${Bits} 의 HDB3 파형`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(S.Ms)}</style>
        <WaveFrame L={L} Heads={Bits.split('')} k={k} T={S.T} ClipId={S.ClipId} />
        {ShowAmi && <WaveRow L={L} Wave={R.Ami} Mid={L.Mids[0]} Unit={Unit} Ticks={Ticks} name={Lab.ami} ClipId={S.ClipId} color={Primary} />}
        <WaveRow L={L} Wave={R.Out} Mid={OutMid} Unit={Unit} Ticks={Ticks} name={Lab.row} ClipId={S.ClipId} color={Primary} width={2.5} bold />
        <ScrambleMarks L={L} Out={R.Out} Subs={R.Subs} Marks={R.Marks} Mid={OutMid} Unit={Unit} ClipId={S.ClipId} ParityY={OutMid + 33} Parity={{ odd: Lab.odd, even: Lab.even }} />
        <DescLines L={L} Lines={Lines} k={k} accent={!!Sub} />
      </svg>
      <StepControls k={k} last={S.LastIdx} playing={S.Steps.playing} dispatch={S.Steps.dispatch} accent={Primary} />
    </div>
  )
}
