// Shannon capacity : B 와 SNR 을 바꾸면 C = B × log2(1 + SNR) 이 어떻게 바뀌는지 그래프로 본다
import { useMemo } from 'react'
import { tween } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { approxCapacity, capacity, curve, dbToRatio, niceCeil } from './shannon'

// 현재 값은 포인트 노랑, 정확한 곡선은 주 색, 근사선은 보조 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyText: NavyText } = Role

type Labels = { x: string; y: string; approx: string; ratio: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { x: L.x ?? '', y: L.y ?? '', approx: L.approx ?? '', ratio: L.ratio ?? '' }
}

const W = 440
const H = 330
const PX0 = 58
const PX1 = 420
const PY0 = 34
const PY1 = 220
const DbMax = 40

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 2 : 1 })
const fmtRatio = (r: number) => r.toFixed(r < 10 ? 2 : r < 100 ? 1 : 0)

export default function ShannonCapacity({ values }: VizProps) {
  const B = Math.min(20, Math.max(1, Number(values.bandwidth) || 10))
  const Db = Math.min(DbMax, Math.max(0, Number(values.snrDb ?? 20)))
  const Approx = values.approx !== false
  const Size = Number(values.size) || 480
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Snr = dbToRatio(Db)
  const C = capacity(B, Snr)

  // y 눈금 : 최대값 (정확한 값 · 근사선 중 큰 쪽) 이 들어가는 5 칸 안팎의 간격
  const Pts = useMemo(() => curve(B, 0, DbMax, 80), [B])
  const Peak = Math.max(Pts[Pts.length - 1].c, approxCapacity(B, DbMax))
  const Step = niceCeil(Peak / 5)
  const YMax = Step * Math.ceil(Peak / Step)
  const Ticks = Array.from({ length: Math.round(YMax / Step) + 1 }, (_, i) => i * Step)

  const fx = (db: number) => PX0 + (db / DbMax) * (PX1 - PX0)
  const fy = (c: number) => PY1 - (c / YMax) * (PY1 - PY0)

  const Path = Pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${fx(p.db).toFixed(1)} ${fy(p.c).toFixed(1)}`).join('')
  const T = tween(Reduced, 200, ['transform'])
  const Mx = fx(Db)
  const My = fy(C)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Shannon capacity, B ${B} MHz, SNR ${fmtRatio(Snr)} (${Db} dB), C ${fmt(C)} Mbps`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        {/* 눈금 */}
        {Ticks.map((t) => (
          <g key={t}>
            <line x1={PX0} x2={PX1} y1={fy(t)} y2={fy(t)} stroke={Line} strokeWidth={1} />
            <text x={PX0 - 8} y={fy(t)} fill={Dim} fontSize={12} textAnchor="end" dominantBaseline="middle">
              {fmt(t)}
            </text>
          </g>
        ))}
        {[0, 10, 20, 30, 40].map((d) => (
          <text key={d} x={fx(d)} y={PY1 + 18} fill={Dim} fontSize={12} textAnchor="middle">
            {d}
          </text>
        ))}
        <text x={PX1} y={PY1 + 36} fill={Dim} fontSize={12} textAnchor="end">
          {Lab.x}
        </text>
        <text x={PX0} y={PY0 - 14} fill={Dim} fontSize={12}>
          {Lab.y}
        </text>

        {/* high SNR 근사선 : 낮은 SNR 에서는 어긋난다 */}
        {Approx && (
          <g>
            <line x1={fx(0)} y1={fy(0)} x2={fx(DbMax)} y2={fy(approxCapacity(B, DbMax))} stroke={NavyText} strokeWidth={1.5} strokeDasharray="5 4" />
            <text x={fx(DbMax) - 6} y={fy(approxCapacity(B, DbMax)) - 8} fill={NavyText} fontSize={12} textAnchor="end">
              {Lab.approx}
            </text>
          </g>
        )}

        {/* 정확한 곡선 */}
        <path d={Path} fill="none" stroke={Primary} strokeWidth={2.5} strokeLinejoin="round" />

        {/* 지금 값 : 축으로 내린 점선과 점 */}
        <line x1={Mx} x2={Mx} y1={My} y2={PY1} stroke={Point} strokeWidth={1.2} strokeDasharray="3 3" />
        <line x1={PX0} x2={Mx} y1={My} y2={My} stroke={Point} strokeWidth={1.2} strokeDasharray="3 3" />
        <g style={{ transform: `translate(${Mx}px, ${My}px)`, transition: T }}>
          <circle r={7} fill={Point} />
        </g>

        {/* 식 */}
        <text x={W / 2} y={PY1 + 66} fill={Dim} fontSize={13} textAnchor="middle">
          {Lab.ratio} = {fmtRatio(Snr)} ({Db} dB)
        </text>
        <text x={W / 2} y={PY1 + 90} fill={Point} fontSize={14} textAnchor="middle">
          C = {B} × log₂(1 + {fmtRatio(Snr)}) = {fmt(C)} Mbps
        </text>
      </svg>
    </div>
  )
}
