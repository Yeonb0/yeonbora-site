// prefix routing : 목적지 주소를 고르면 맞는 prefix 줄이 켜지고, 그 prefix 길이만큼의 앞 bit 가 같은 방향으로 묶여 보인다
import { useState } from 'react'
import { BitBlock, BitSize, Looks, type BitLook } from '../subnet-mask/BitBlock'
import { Chips } from '../subnet-mask/Chips'
import { formatIp, formatPrefix, ipBits, lookup, parseIp, parsePrefix, prefixRange, contains, type Prefix } from '../subnet-mask/ip'
import { tween } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'

const Pad = 12
const LabelW = 52
const RowH = 34
const Gap = 8

const { bg: Bg, fg: Fg, dim: Dim, line: Line, primaryDeep: Deep, point: Point, navyPoint: Navy, navyText: NavyText } = Role

const DefaultDests = { a: '194.24.17.4', b: '194.24.3.9', c: '194.24.9.1', d: '194.24.13.5' }
const DefaultTable = { Cambridge: '194.24.0.0/21', Edinburgh: '194.24.8.0/22', Oxford: '194.24.16.0/20' }

const rec = (v: unknown): Record<string, string> => (typeof v === 'object' && v ? (v as Record<string, string>) : {})

export default function PrefixRouting({ values }: VizProps) {
  const Size = Number(values.size) || 480
  const Lab = rec(values.labels)
  const Reduced = useReducedMotion()

  const Dests = Object.entries({ ...DefaultDests, ...rec(values.dests) }).flatMap(([key, t]) => {
    const ip = parseIp(String(t))
    return ip === null ? [] : [{ key, text: String(t).trim(), ip }]
  })
  // 잘못된 줄은 건너뛰고, 하나도 없으면 노트의 표
  const Rows0 = Object.entries(rec(values.table)).flatMap(([name, t]) => {
    const p = parsePrefix(String(t))
    return p === null ? [] : [{ name, p }]
  })
  const Rows: { name: string; p: Prefix }[] = Rows0.length > 0 ? Rows0 : Object.entries(DefaultTable).map(([name, t]) => ({ name, p: parsePrefix(t)! }))

  const [Pick, setPick] = useState('')
  const Cur = Dests.find((d) => d.key === Pick) ?? Dests[0]
  if (!Cur) return <div style={{ background: Bg, borderRadius: 8, minHeight: 120 }} />

  const T = tween(Reduced, 300, ['fill', 'stroke', 'opacity'])
  const Hit = lookup(
    Rows.map((r) => r.p),
    Cur.ip,
  )
  const HitLen = Hit >= 0 ? Rows[Hit].p.len : 0

  const W = Pad + LabelW + BitSize.width + 16
  const x0 = Pad + LabelW
  const TableY = Pad + BitSize.height + Gap + 8
  const ResY = TableY + Rows.length * RowH + 20
  const H = ResY + 14
  const Mono = 'ui-monospace, monospace'

  const destLook = (i: number): BitLook => (i < HitLen ? Looks.net : Looks.host)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`목적지 ${Cur.text} : ${Hit >= 0 ? `${Rows[Hit].name} ${formatPrefix(Rows[Hit].p)}` : '맞는 prefix 없음'}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <BitBlock x={x0} y={Pad} Bits={ipBits(Cur.ip)} look={destLook} caption={Cur.text} label={Lab.dest ?? ''} labelFill={NavyText} boundary={Hit >= 0 ? HitLen : undefined} T={T} />
        {Rows.map((r, j) => {
          const On = j === Hit
          const Inside = contains(r.p, Cur.ip)
          const y = TableY + j * RowH
          const R = prefixRange(r.p)
          return (
            <g key={r.name}>
              <rect x={Pad} y={y} width={W - Pad * 2} height={RowH - 4} rx={6} strokeWidth={On ? 2 : 1} style={{ fill: On ? Navy : Inside ? Deep : 'transparent', stroke: On ? Point : Line, transition: T }} />
              <text x={Pad + 10} y={y + (RowH - 4) / 2 + 1} fontSize={13} dominantBaseline="middle" style={{ fill: On ? Fg : Dim, transition: T }}>
                {r.name}
              </text>
              <text x={Pad + 86} y={y + (RowH - 4) / 2 + 1} fontSize={13} fontFamily={Mono} dominantBaseline="middle" style={{ fill: On ? Fg : Dim, transition: T }}>
                {formatPrefix(r.p)}
              </text>
              <text x={Pad + 206} y={y + (RowH - 4) / 2 + 1} fontSize={11} fontFamily={Mono} dominantBaseline="middle" style={{ fill: On ? NavyText : Dim, transition: T }}>
                {formatIp(R.first)} ~ {formatIp(R.last)}
              </text>
            </g>
          )
        })}
        <text x={W / 2} y={ResY} fontSize={13} textAnchor="middle" dominantBaseline="middle" style={{ fill: Hit >= 0 ? Point : Dim, transition: T }}>
          {Hit >= 0 ? `${Cur.text} → ${Rows[Hit].name} ${Lab.go ?? ''}` : (Lab.none ?? '')}
        </text>
      </svg>
      <Chips Items={Dests.map((d) => ({ key: d.key, label: d.text }))} value={Cur.key} onChange={setPick} ariaLabel={Lab.chips ?? ''} />
    </div>
  )
}
