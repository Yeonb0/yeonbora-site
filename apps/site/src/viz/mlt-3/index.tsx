// MLT-3 : bit 열이 한 칸씩 MLT-3 파형으로 그려진다 (0 은 그대로, 1 은 0 -> + -> 0 -> - 순서로)
import { fadeInCss } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import type { VizProps } from '../types'
import { mlt3 } from '../line-coding/multi'
import { DescLines, readBits, readLabels, WaveFrame, WaveRow, waveLayout, useWaveScene } from '../line-coding/WaveRows'

const { bg: Bg, primary: Primary, point: Point } = Role

const Defaults = {
  row: 'MLT-3',
  same: '0 → 앞이랑 똑같이',
  toZero: '1 → 0 이 아님 → 0',
  up: '1 → 0 에서 + (직전 - 의 반대)',
  down: '1 → 0 에서 - (직전 + 의 반대)',
  start: '1 → 0 에서 + (처음)',
}

const Ticks = [
  { v: 1, text: '+V' },
  { v: 0, text: '0V' },
  { v: -1, text: '-V' },
]
const Unit = 18

export default function Mlt3Viz({ values }: VizProps) {
  const Bits = readBits(values.input, 16)
  const Lab = readLabels(values.labels, Defaults)
  const Wave = Bits ? mlt3(Bits) : []
  const S = useWaveScene(values, Bits.length)
  if (Bits.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const L = waveLayout(Bits.length, [72])
  const k = S.k
  // 지금 칸 설명 : 앞 level 과 그 전의 + · - 를 보고 고른다
  const Cur = k > 0 ? Wave[k - 1] : 0
  const Prev = Wave.slice(0, k).filter((v) => v !== 0).at(-1)
  let Line1 = Lab.same
  if (Bits[k] === '1') Line1 = Cur !== 0 ? Lab.toZero : Prev === undefined ? Lab.start : Wave[k] > 0 ? Lab.up : Lab.down

  return (
    <div style={{ width: `min(${S.Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${L.W} ${L.H}`} role="img" aria-label={`bit ${Bits} 의 MLT-3 파형`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(S.Ms)}</style>
        <WaveFrame L={L} Heads={Bits.split('')} k={k} T={S.T} ClipId={S.ClipId} />
        <WaveRow L={L} Wave={Wave} Mid={L.Mids[0]} Unit={Unit} Ticks={Ticks} name={Lab.row} ClipId={S.ClipId} color={Point} width={2.5} bold />
        <DescLines L={L} Lines={[Line1]} k={k} />
      </svg>
      <StepControls k={k} last={S.LastIdx} playing={S.Steps.playing} dispatch={S.Steps.dispatch} accent={Primary} />
    </div>
  )
}
