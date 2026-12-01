// longest matching prefix : 목적지 bit 를 두 prefix 와 앞에서부터 비교해, 둘 다 포함하면 더 긴 쪽을 고른다
import { useState } from 'react'
import { BitBlock, BitSize, Looks, type BitLook } from '../subnet-mask/BitBlock'
import { Chips } from '../subnet-mask/Chips'
import { formatPrefix, ipBits, networkOf, parseIp, parsePrefix, type Prefix } from '../subnet-mask/ip'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { compareDest, pickLongest } from './lpm'

const StepMs = 1300
const HoldMs = 2800
const Pad = 12
const LabelW = 52
const Gap = 8
const Blocks = 3
const Scenes = 4

const { bg: Bg, fg: Fg, dim: Dim, primary: Primary, point: Point, navyText: NavyText } = Role

const Default = { dests: { a: '194.24.14.72', b: '194.24.2.5', c: '194.24.40.1' }, prefixes: { a: '194.24.0.0/19', b: '194.24.12.0/22' } }

const rec = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})

export default function LongestPrefix({ values }: VizProps) {
  const Size = Number(values.size) || 480
  const Speed = Number(values.speed) || 1
  const Loop = values.loop === true
  const Lab = rec(values.labels)
  const Reduced = useReducedMotion()

  // 목적지 후보 : 잘못된 값은 건너뛴다
  const DestText = { ...Default.dests, ...rec(values.dests) }
  const Dests = Object.entries(DestText).flatMap(([key, t]) => {
    const ip = parseIp(String(t))
    return ip === null ? [] : [{ key, text: String(t).trim(), ip }]
  })
  const PText = { ...Default.prefixes, ...rec(values.prefixes) }
  const Ps = [parsePrefix(String(PText.a)) ?? parsePrefix(Default.prefixes.a)!, parsePrefix(String(PText.b)) ?? parsePrefix(Default.prefixes.b)!] as [Prefix, Prefix]
  const Names = [Lab.a ?? 'A', Lab.b ?? 'B']

  const [Pick, setPick] = useState('')
  const Cur = Dests.find((d) => d.key === Pick) ?? Dests[0]

  const Steps = useSteps(Scenes, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Scenes - 1)

  if (!Cur) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms, ['fill', 'stroke', 'opacity'])
  const Res = pickLongest(Ps, Cur.ip)
  const Cmp = Ps.map((p) => compareDest(Cur.ip, p))
  const DestBits = ipBits(Cur.ip)
  const Won = k === 3 ? Res.index : -1
  // 마지막 장면에서 목적지의 앞 bit 를 고른 prefix 길이만큼 칠한다
  const WonLen = Won >= 0 ? Ps[Won].len : 0

  const W = Pad + LabelW + BitSize.width + 16
  const x0 = Pad + LabelW
  const BlockH = BitSize.height + Gap
  const RowEv = Pad + Blocks * BlockH + 12
  const H = RowEv + 14

  const destLook = (i: number): BitLook => (k === 3 && i < WonLen ? Looks.net : Looks.host)
  // prefix 의 bit : 일치는 network 색, 처음 달라지는 bit 는 노랑
  const prefixLook = (j: number) => (i: number): BitLook => {
    const C = Cmp[j]
    if (!C.contained && i === C.matchLen) return Looks.changed
    return Looks.net
  }

  const Desc = [
    `목적지 ${Cur.text} 를 bit 로`,
    describeCmp(0),
    describeCmp(1),
    Res.index < 0 ? '두 prefix 모두 포함하지 않음' : Res.contained.length === 1 ? `포함하는 것은 ${Names[Res.index]} 하나뿐` : `둘 다 포함 → 더 긴 /${Ps[Res.index].len} 인 ${Names[Res.index]} 선택`,
  ]

  function describeCmp(j: number): string {
    const P = Ps[j]
    const C = Cmp[j]
    return C.contained ? `${Names[j]} /${P.len} : 앞 ${P.len} bit 일치 → 포함` : `${Names[j]} /${P.len} : ${C.matchLen + 1}번째 bit 가 달라 → 포함 X`
  }

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`목적지 ${Cur.text} 의 longest matching prefix. ${Desc[k]}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        <BitBlock x={x0} y={Pad} Bits={DestBits} look={destLook} caption={Cur.text} label={Lab.dest ?? ''} labelFill={k === 0 ? NavyText : Dim} boundary={k === 3 ? WonLen : undefined} T={T} />
        {[0, 1].map((j) => {
          if (k < j + 1) return null
          const P = Ps[j]
          const Mine = Won === j
          const Bits = ipBits(networkOf(P.addr, P.len))
          return (
            <g key={`p${j}`} className={k === j + 1 ? FadeInClass : undefined}>
              <BitBlock
                x={x0}
                y={Pad + (j + 1) * BlockH}
                Bits={Bits}
                look={prefixLook(j)}
                caption={`${Names[j]} ${formatPrefix({ addr: networkOf(P.addr, P.len), len: P.len })}${Mine ? ' ← 선택' : ''}`}
                captionFill={Mine ? Point : k === j + 1 ? NavyText : Dim}
                label={Lab.prefix ?? ''}
                labelFill={Mine ? Point : k === j + 1 ? NavyText : Dim}
                boundary={P.len}
                hideFrom={P.len}
                T={T}
              />
            </g>
          )
        })}
        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={RowEv} fill={k === 3 && Res.index >= 0 ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Desc[k]}
        </text>
      </svg>
      <Chips
        Items={Dests.map((d) => ({ key: d.key, label: d.text }))}
        value={Cur.key}
        onChange={(key) => {
          setPick(key)
          Steps.dispatch({ type: 'replay' })
        }}
        ariaLabel={Lab.chips ?? ''}
      />
      <StepControls k={k} last={Scenes - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
