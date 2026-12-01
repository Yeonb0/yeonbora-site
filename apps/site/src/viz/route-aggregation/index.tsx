// route aggregation : next hop 이 같은 prefix 셋을 bit 로 펼쳐 공통 앞부분을 찾고, 합친 prefix 의 범위를 띠로 보인다
import { BitBlock, BitSize, Looks, type BitLook } from '../subnet-mask/BitBlock'
import { aggregate, formatPrefix, ipBits, networkOf, parsePrefix, prefixRange, type Prefix } from '../subnet-mask/ip'
import { FadeInClass, fadeInCss, tween, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { stripSlices } from './strip'

const StepMs = 1400
const HoldMs = 3000
const Pad = 12
const LabelW = 52
const Gap = 8
const StripH = 24
const Scenes = 4

const { bg: Bg, fg: Fg, dim: Dim, primary: Primary, primaryDeep: Deep, point: Point, navyText: NavyText } = Role

const Default = ['194.24.0.0/21', '194.24.8.0/22', '194.24.16.0/20']

const rec = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})

export default function RouteAggregation({ values }: VizProps) {
  const Size = Number(values.size) || 480
  const Speed = Number(values.speed) || 1
  const Loop = values.loop === true
  const Lab = rec(values.labels)
  const Reduced = useReducedMotion()

  const Raw = rec(values.prefixes)
  const Parsed = ['a', 'b', 'c'].map((key, i) => parsePrefix(String(Raw[key] ?? '')) ?? parsePrefix(Default[i])!)
  // 같은 값이 겹치지 않게 network 주소로 맞춘다
  const Ps: Prefix[] = Parsed.map((p) => ({ addr: networkOf(p.addr, p.len), len: p.len }))
  const Agg = aggregate(Ps)!
  const Strip = stripSlices(Ps, Agg)
  const Names = [Lab.a ?? '', Lab.b ?? '', Lab.c ?? '']

  const Steps = useSteps(Scenes, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const k = Math.min(Steps.k, Scenes - 1)
  const Ms = tweenMs(StepMs, Speed)
  const T = tween(Reduced, Ms, ['fill', 'stroke', 'opacity'])

  const W = Pad + LabelW + BitSize.width + 16
  const x0 = Pad + LabelW
  const BlockH = BitSize.height + Gap
  const MergedY = Pad + 3 * BlockH
  const StripY = MergedY + BlockH + 6
  const TickY = StripY + StripH + 13
  const RowEv = TickY + 24
  const H = RowEv + 14

  // 칸 번호로 쓰는 octet : 칸이 256 개 이상이면 3 번째, 아니면 4 번째
  const octet = (a: number) => (Strip.size >= 256 ? (a >>> 8) & 255 : a & 255)
  const Cw = BitSize.width / Strip.Slices.length
  const Gaps = Strip.Runs.filter((r) => r.owner < 0)

  const look = (i: number): BitLook => (k >= 1 && i < Agg.len ? Looks.maskOne : Looks.net)

  const Desc = [
    'next hop 이 같은 prefix 셋',
    `앞 ${Agg.len} bit 가 모두 같음`,
    `${formatPrefix(Agg)} 로 합침 : 모두 포함하는 가장 작은 prefix`,
    Gaps.length > 0 ? `중간 ${octet(Strip.Slices[Gaps[0].from].start)} ~ ${octet(Strip.Slices[Gaps[0].to].start)} 비어 있어도 괜찮음` : '빈 곳 없이 꼭 맞음',
  ]

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${Ps.map(formatPrefix).join(', ')} 를 ${formatPrefix(Agg)} 로 합침. ${Desc[k]}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>
        {Ps.map((p, j) => (
          <BitBlock key={j} x={x0} y={Pad + j * BlockH} Bits={ipBits(p.addr)} look={look} caption={formatPrefix(p)} captionFill={k === 0 ? NavyText : Dim} label={Names[j]} labelFill={k === 0 ? NavyText : Dim} boundary={p.len} hideFrom={p.len} T={T} />
        ))}

        {k >= 2 && (
          <g className={k === 2 ? FadeInClass : undefined}>
            <BitBlock x={x0} y={MergedY} Bits={ipBits(Agg.addr)} look={() => Looks.maskOne} caption={formatPrefix(Agg)} captionFill={Point} label={Lab.merged ?? ''} labelFill={Point} boundary={Agg.len} hideFrom={Agg.len} T={T} />
            {/* 범위 띠 : 칸마다 어느 entry 에 속하는지 */}
            {Strip.Slices.map((s, i) => (
              <rect key={i} x={x0 + i * Cw + 0.5} y={StripY} width={Cw - 1} height={StripH} rx={2} strokeWidth={1} strokeDasharray={s.owner < 0 ? '3 2' : undefined} style={{ fill: s.owner < 0 ? 'transparent' : Deep, stroke: s.owner < 0 ? (k === 3 ? Point : Dim) : Primary, transition: T }} />
            ))}
            {Strip.Runs.filter((r) => r.owner >= 0 && r.to - r.from >= 2).map((r) => (
              <text key={`n${r.from}`} x={x0 + ((r.from + r.to + 1) / 2) * Cw} y={StripY + StripH / 2 + 1} fill={Fg} fontSize={12} textAnchor="middle" dominantBaseline="middle">
                {r.owner + 1}
              </text>
            ))}
            <rect x={x0 - 2} y={StripY - 3} width={BitSize.width + 4} height={StripH + 6} rx={5} fill="none" strokeWidth={2} style={{ stroke: k === 2 ? Point : NavyText, transition: T }} />
            {Strip.Runs.map((r) => (
              <text key={`t${r.from}`} x={x0 + r.from * Cw} y={TickY} fill={r.owner < 0 && k === 3 ? Point : Dim} fontSize={12} fontFamily="ui-monospace, monospace">
                {octet(Strip.Slices[r.from].start)}
              </text>
            ))}
            <text x={x0 + BitSize.width} y={TickY} fill={Dim} fontSize={12} fontFamily="ui-monospace, monospace" textAnchor="end">
              {octet(prefixRange(Agg).last)}
            </text>
            <text x={x0 - 10} y={StripY + StripH / 2 + 1} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
              {Strip.size >= 256 ? 'octet 3' : 'octet 4'}
            </text>
          </g>
        )}
        <text key={`ev${k}`} className={FadeInClass} x={W / 2} y={RowEv} fill={Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Desc[k]}
        </text>
      </svg>
      <StepControls k={k} last={Scenes - 1} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
