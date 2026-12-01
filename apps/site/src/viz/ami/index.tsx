// AMI : bit 열이 한 칸씩 AMI 파형으로 그려진다 (0 -> 0V, 1 -> +V · -V 교대)
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { fadeInCss } from '../motion'
import type { VizProps } from '../types'
import { ami } from '../line-coding/multi'
import { DescLines, readBits, readLabels, WaveFrame, WaveRow, waveLayout, useWaveScene } from '../line-coding/WaveRows'

const { bg: Bg, primary: Primary, point: Point } = Role

const Defaults = {
  row: 'AMI',
  zero: '0 → 0V',
  first: '1 → +V (처음 1)',
  plus: '1 → +V (앞의 1 은 -V)',
  minus: '1 → -V (앞의 1 은 +V)',
}

const Ticks = [
  { v: 1, text: '+V' },
  { v: -1, text: '-V' },
]
const Unit = 16

export default function AmiViz({ values }: VizProps) {
  const Bits = readBits(values.input, 16)
  const Lab = readLabels(values.labels, Defaults)
  const Wave = Bits ? ami(Bits) : []
  const S = useWaveScene(values, Bits.length)
  if (Bits.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const L = waveLayout(Bits.length, [64])
  const k = S.k
  // 지금 칸 설명 : 앞의 1 부호를 보고 고른다
  const Prev = Wave.slice(0, k).filter((v) => v !== 0).at(-1)
  const Line1 = Bits[k] === '0' ? Lab.zero : Prev === undefined ? Lab.first : Wave[k] > 0 ? Lab.plus : Lab.minus

  return (
    <div style={{ width: `min(${S.Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${L.W} ${L.H}`} role="img" aria-label={`bit ${Bits} 의 AMI 파형`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(S.Ms)}</style>
        <WaveFrame L={L} Heads={Bits.split('')} k={k} T={S.T} ClipId={S.ClipId} />
        <WaveRow L={L} Wave={Wave} Mid={L.Mids[0]} Unit={Unit} Ticks={Ticks} name={Lab.row} ClipId={S.ClipId} color={Point} width={2.5} bold />
        <DescLines L={L} Lines={[Line1]} k={k} />
      </svg>
      <StepControls k={k} last={S.LastIdx} playing={S.Steps.playing} dispatch={S.Steps.dispatch} accent={Primary} />
    </div>
  )
}
