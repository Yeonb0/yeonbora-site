// subnet mask : IP 와 /n 으로 mask · 첫 주소 (host bit 를 0 으로) · 끝 주소 (host bit 를 1 로) 를 bit 로 보여 준다
import { useEffect, useState } from 'react'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { BitBlock, BitSize, Looks, type BitLook } from './BitBlock'
import { subnetView } from './subnet'

const StepMs = 1100
const HoldMs = 2600
const Pad = 12
const LabelW = 52
const Gap = 8
const Blocks = 4

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, navyText: NavyText } = Role

type Labels = { ip: string; mask: string; first: string; last: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { ip: L.ip ?? '', mask: L.mask ?? '', first: L.first ?? '', last: L.last ?? '' }
}

export default function SubnetMask({ values }: VizProps) {
  const IpText = String(values.ip ?? '')
  const PrefixCfg = Math.round(Number(values.prefix ?? 28))
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  // 화면 안 − · + 로 바꾼 길이 (config 가 바뀌면 다시 config 값)
  const [Len, setLen] = useState(PrefixCfg)
  useEffect(() => setLen(PrefixCfg), [PrefixCfg])

  // 잘못된 주소면 노트의 예시로
  const Parsed = subnetView(IpText, Len)
  const IpShown = Parsed ? IpText.trim() : '205.16.37.39'
  const V = Parsed ?? subnetView(IpShown, Len)!
  const n = V.len

  const Steps = useSteps(Blocks, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Blocks - 1)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms, ['fill', 'stroke', 'opacity'])

  const W = Pad + LabelW + BitSize.width + 16
  const x0 = Pad + LabelW
  const BlockH = BitSize.height + Gap
  const Top = Pad
  const RowEv = Top + Blocks * BlockH + 12
  const H = RowEv + 14

  // 한 줄의 bit 모양
  const netHost = (Bits: string, ChangedFrom?: string): ((i: number) => BitLook) => (i) => {
    if (i < n) return Looks.net
    return ChangedFrom !== undefined && Bits[i] !== ChangedFrom[i] ? Looks.changed : Looks.host
  }
  const maskLook = (i: number): BitLook => (i < n ? Looks.maskOne : Looks.hostDim)

  const Desc = [
    `${IpShown}/${n} : 앞 ${n} bit 는 network, 뒤 ${32 - n} bit 는 host`,
    `mask : 앞 ${n} bit 가 1 → ${V.mask}`,
    `뒤 ${32 - n} bit 만 0 으로 → 첫 주소 ${V.first}`,
    `뒤 ${32 - n} bit 를 1 로 → 끝 주소 ${V.last} (주소 ${V.count.toLocaleString('en-US')}개)`,
  ]

  const Rows = [
    { key: 'ip', label: Lab.ip, bits: V.ipBits, caption: `${IpShown}/${n}`, look: netHost(V.ipBits) },
    { key: 'mask', label: Lab.mask, bits: V.maskBits, caption: V.mask, look: maskLook },
    { key: 'first', label: Lab.first, bits: V.firstBits, caption: V.first, look: netHost(V.firstBits, V.ipBits) },
    { key: 'last', label: Lab.last, bits: V.lastBits, caption: V.last, look: netHost(V.lastBits, V.ipBits) },
  ]

  const stepBtn = (label: string, sign: string, d: number, off: boolean) => (
    <button
      type="button"
      aria-label={label}
      disabled={off}
      onClick={() => setLen((l) => Math.max(1, Math.min(32, l + d)))}
      style={{ boxSizing: 'border-box', width: 44, height: 44, display: 'grid', placeItems: 'center', background: 'none', color: Fg, border: `1px solid ${Line}`, borderRadius: 10, fontSize: 20, opacity: off ? 0.35 : 1, cursor: off ? 'default' : 'pointer', touchAction: 'manipulation' }}
    >
      {sign}
    </button>
  )

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${IpShown}/${n} 의 mask ${V.mask}, 첫 주소 ${V.first}, 끝 주소 ${V.last}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {Rows.map((R, j) =>
          k >= j ? (
            <g key={R.key} className={j === k ? FadeInClass : undefined}>
              <BitBlock x={x0} y={Top + j * BlockH} Bits={R.bits} look={R.look} caption={R.caption} captionFill={j === k ? NavyText : Dim} label={R.label} labelFill={j === k ? NavyText : Dim} boundary={n} T={T} />
            </g>
          ) : null,
        )}
        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={RowEv} fill={Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Desc[k]}
        </text>
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 6 }}>
        {stepBtn('prefix 줄이기', '−', -1, Len <= 1)}
        <span style={{ minWidth: 56, textAlign: 'center', color: Primary, fontFamily: 'ui-monospace, monospace', fontSize: 16 }}>/{n}</span>
        {stepBtn('prefix 늘이기', '+', 1, Len >= 32)}
      </div>
      <StepControls k={k} last={Blocks - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
