// 2B1Q : bit 쌍이 한 칸씩 네 level (+3 · +1 · -1 · -3) 파형으로 그려진다
import { fadeInCss } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import type { VizProps } from '../types'
import { twoB1Q } from '../line-coding/multi'
import { DescLines, readBits, readLabels, WaveFrame, WaveRow, waveLayout, useWaveScene } from '../line-coding/WaveRows'

const { bg: Bg, primary: Primary, point: Point } = Role

const Defaults = {
  row: '2B1Q',
  same: '앞이랑 부호 같음',
  flip: '앞이랑 부호 반대',
  one: '1',
  three: '3',
  start: '처음',
}

const Ticks = [3, 1, -1, -3].map((v) => ({ v, text: v > 0 ? `+${v}` : `${v}` }))
const Unit = 13
const fmt = (v: number) => (v > 0 ? `+${v}` : `${v}`)

export default function TwoB1QViz({ values }: VizProps) {
  // 쌍이 되도록 짝수 개만 쓴다
  const Raw = readBits(values.input, 16)
  const Bits = Raw.slice(0, Raw.length - (Raw.length % 2))
  const Lab = readLabels(values.labels, Defaults)
  const Wave = Bits ? twoB1Q(Bits) : []
  const S = useWaveScene(values, Wave.length)
  if (Wave.length === 0) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const L = waveLayout(Wave.length, [104])
  const k = S.k
  const Heads = Wave.map((_, i) => Bits.slice(i * 2, i * 2 + 2))
  const Pair = Heads[k]
  // 지금 칸 설명 : 첫 bit 는 부호, 둘째 bit 는 크기
  const Before = k > 0 ? fmt(Wave[k - 1]) : `+ (${Lab.start})`
  const Line1 = `${Pair} → ${Pair[0] === '0' ? Lab.same : Lab.flip} · ${Pair[1] === '0' ? Lab.one : Lab.three}`
  const Line2 = `${Before} → ${fmt(Wave[k])}`

  return (
    <div style={{ width: `min(${S.Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${L.W} ${L.H}`} role="img" aria-label={`bit ${Bits} 의 2B1Q 파형`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(S.Ms)}</style>
        <WaveFrame L={L} Heads={Heads} k={k} T={S.T} ClipId={S.ClipId} />
        <WaveRow L={L} Wave={Wave} Mid={L.Mids[0]} Unit={Unit} Ticks={Ticks} name={Lab.row} ClipId={S.ClipId} color={Point} width={2.5} bold />
        <DescLines L={L} Lines={[Line1, Line2]} k={k} />
      </svg>
      <StepControls k={k} last={S.LastIdx} playing={S.Steps.playing} dispatch={S.Steps.dispatch} accent={Primary} />
    </div>
  )
}
