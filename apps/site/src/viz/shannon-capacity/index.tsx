// Shannon capacity : B 와 SNR 을 바꾸면 C = B × log2(1 + SNR) 이 어떻게 바뀌는지 그래프로 본다
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { dragHandlers } from '../drag'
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
  return {
    x: L.x ?? '',
    y: L.y ?? '',
    approx: L.approx ?? '',
    ratio: L.ratio ?? '',
  }
}

const W = 440
const H = 330
const PX0 = 58
const PX1 = 420
const PY0 = 34
const PY1 = 220
const DbMax = 40

const clampB = (v: number) => Math.min(20, Math.max(1, Math.round(v) || 10))
const clampDb = (v: number) => Math.min(DbMax, Math.max(0, Math.round(v) || 0))
// 고를 수 있는 B (MHz) : 처음 값이 이 안에 없으면 함께 보인다
const BChoices = [5, 10, 20]

const Btn: CSSProperties = {
  boxSizing: 'border-box',
  minWidth: 44,
  height: 44,
  padding: '0 10px',
  background: 'none',
  border: `1px solid ${Line}`,
  borderRadius: 10,
  color: Fg,
  fontSize: 14,
  cursor: 'pointer',
  touchAction: 'manipulation',
}

const Row: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
}

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 2 : 1 })
// 식 줄의 C 는 노트처럼 소수 둘째 자리까지
const fmtC = (n: number) =>
  n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
const fmtRatio = (r: number) => r.toFixed(r < 10 ? 2 : r < 100 ? 1 : 0)

export default function ShannonCapacity({ values }: VizProps) {
  // config 값은 처음 값, 읽는 사람이 버튼 · 끌기로 바꾼 값을 따로 들고 있는다
  const [B, setB] = useState(clampB(Number(values.bandwidth)))
  const [Db, setDb] = useState(clampDb(Number(values.snrDb ?? 20)))
  useEffect(() => setB(clampB(Number(values.bandwidth))), [values.bandwidth])
  useEffect(() => setDb(clampDb(Number(values.snrDb ?? 20))), [values.snrDb])
  const Approx = values.approx !== false
  const Size = Number(values.size) || 480
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Choices = BChoices.includes(B) ? BChoices : [...BChoices, B].sort((a, b) => a - b)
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
  const Drag = dragHandlers((x) => setDb(clampDb(((x - PX0) / (PX1 - PX0)) * DbMax)))
  const Mx = fx(Db)
  const My = fy(C)

  return (
    <div
      style={{
        width: `min(${Size}px, 100%)`,
        margin: '0 auto',
        background: Bg,
        borderRadius: 8,
        paddingBottom: 6,
      }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Shannon capacity, B ${B} MHz, SNR ${fmtRatio(Snr)} (${Db} dB), C ${fmtC(C)} Mbps`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
      >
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
          {/* 끌기 손잡이 : 손가락이 닿는 넉넉한 투명 원, 가로로 끌면 SNR 이 바뀐다 */}
          <circle r={22} fill="transparent" style={{ cursor: 'grab', touchAction: 'none' }} {...Drag} />
        </g>

        {/* 식 */}
        <text x={W / 2} y={PY1 + 66} fill={Dim} fontSize={13} textAnchor="middle">
          {Lab.ratio} = {fmtRatio(Snr)} ({Db} dB)
        </text>
        <text x={W / 2} y={PY1 + 90} fill={Point} fontSize={14} textAnchor="middle">
          C = {B} MHz × log₂(1 + {fmtRatio(Snr)}) = {fmtC(C)} Mbps
        </text>
      </svg>

      {/* 조작 : SNR 은 ± 로 1 dB 씩 (그래프 점을 끌어도 된다), B 는 몇 단계 중에서 고른다 */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          padding: '8px 8px 4px',
          color: Dim,
          fontSize: 13,
        }}
      >
        <div style={Row}>
          <span>{Lab.x}</span>
          <button type="button" aria-label="SNR 1 dB 내리기" disabled={Db <= 0} style={{ ...Btn, opacity: Db <= 0 ? 0.35 : 1 }} onClick={() => setDb(clampDb(Db - 1))}>
            −
          </button>
          <span
            style={{
              minWidth: 28,
              color: Fg,
              textAlign: 'center',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {Db}
          </span>
          <button type="button" aria-label="SNR 1 dB 올리기" disabled={Db >= DbMax} style={{ ...Btn, opacity: Db >= DbMax ? 0.35 : 1 }} onClick={() => setDb(clampDb(Db + 1))}>
            +
          </button>
        </div>
        <div style={Row}>
          <span>B</span>
          {Choices.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={b === B}
              style={{
                ...Btn,
                borderColor: b === B ? Point : Line,
                color: b === B ? Point : Fg,
              }}
              onClick={() => setB(b)}
            >
              {b}
            </button>
          ))}
          <span>MHz</span>
        </div>
      </div>
    </div>
  )
}
