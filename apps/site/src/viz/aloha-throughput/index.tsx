// ALOHA throughput : G 를 움직이며 Pure (S = G e^-2G) 와 Slotted (S = G e^-G) 곡선과 최대점을 본다
import { useEffect, useState } from 'react'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { curvePath, peakG, pureS, slottedS, throughput, type Kind } from './throughput'

const W = 440
const X0 = 52
const XR = W - 16
const Y0 = 62
const Y1 = 250
const GMax = 3
const SMax = 0.4

// Pure 는 주 색, Slotted 는 포인트 남색, 지금 G 는 포인트 노랑
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyText: NavyText } = Role

type Labels = { pure: string; slotted: string; g: string; s: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { pure: L.pure ?? '', slotted: L.slotted ?? '', g: L.g ?? '', s: L.s ?? '' }
}

const x = (G: number) => X0 + (G / GMax) * (XR - X0)
const y = (S: number) => Y1 - (S / SMax) * (Y1 - Y0)
const Mono = 'ui-monospace, monospace'
const fmt = (v: number) => v.toFixed(3)

export default function AlohaThroughput({ values }: VizProps) {
  const G0 = Math.min(GMax, Math.max(0, Number(values.g ?? 0.5)))
  const ShowPure = values.showPure !== false
  const ShowSlotted = values.showSlotted !== false
  const Size = Number(values.size) || 480
  const Lab = readLabels(values.labels)

  // G 는 화면에서도 끌어 바꾼다 (작업대 값이 바뀌면 그 값으로 돌아간다)
  const [G, setG] = useState(G0)
  useEffect(() => setG(G0), [G0])

  const Kinds: { kind: Kind; name: string; color: string; shown: boolean; f: (g: number) => number; formula: string }[] = [
    { kind: 'pure', name: Lab.pure, color: Primary, shown: ShowPure, f: pureS, formula: 'S = G × e^(-2G)' },
    { kind: 'slotted', name: Lab.slotted, color: NavyText, shown: ShowSlotted, f: slottedS, formula: 'S = G × e^(-G)' },
  ]
  const H = Y1 + 36

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 8 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`ALOHA throughput. G = ${G.toFixed(2)} 일 때 Pure S = ${fmt(pureS(G))}, Slotted S = ${fmt(slottedS(G))}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        {/* 눈금 */}
        {[0, 0.1, 0.2, 0.3, 0.4].map((s) => (
          <g key={s}>
            <line x1={X0} x2={XR} y1={y(s)} y2={y(s)} stroke={Line} strokeWidth={1} strokeDasharray={s === 0 ? undefined : '2 4'} />
            <text x={X0 - 6} y={y(s) + 4} fill={Dim} fontSize={11} textAnchor="end" fontFamily={Mono}>
              {s.toFixed(1)}
            </text>
          </g>
        ))}
        {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((g) => (
          <g key={g}>
            <line x1={x(g)} x2={x(g)} y1={Y1} y2={Y1 + 4} stroke={Dim} strokeWidth={1} />
            <text x={x(g)} y={Y1 + 17} fill={Dim} fontSize={11} textAnchor="middle" fontFamily={Mono}>
              {g}
            </text>
          </g>
        ))}
        <text x={XR} y={Y1 + 32} fill={Dim} fontSize={12} textAnchor="end">
          {Lab.g}
        </text>
        <text x={X0 - 6} y={Y0 - 8} fill={Dim} fontSize={12} textAnchor="end">
          {Lab.s}
        </text>

        {/* 지금 G */}
        <line x1={x(G)} x2={x(G)} y1={Y0} y2={Y1} stroke={Point} strokeWidth={1.5} strokeDasharray="4 3" />

        {Kinds.map((K) =>
          K.shown ? (
            <g key={K.kind}>
              <path d={curvePath(K.f, GMax, 120, (g, s) => [x(g), y(s)])} fill="none" stroke={K.color} strokeWidth={2.5} strokeLinejoin="round" />
              {/* 최대점 */}
              <line x1={x(peakG(K.kind))} x2={x(peakG(K.kind))} y1={y(K.f(peakG(K.kind)))} y2={Y1} stroke={K.color} strokeWidth={1} strokeDasharray="2 3" />
              <circle cx={x(peakG(K.kind))} cy={y(K.f(peakG(K.kind)))} r={4.5} fill={Bg} stroke={K.color} strokeWidth={2} />
              <text x={x(peakG(K.kind)) + 8} y={y(K.f(peakG(K.kind))) - 8} fill={K.color} fontSize={12} fontFamily={Mono}>
                G = {K.kind === 'pure' ? '1/2' : '1'} · S = {fmt(K.f(peakG(K.kind)))}
              </text>
              {/* 지금 G 의 점 */}
              <circle cx={x(G)} cy={y(K.f(G))} r={5.5} fill={Point} />
            </g>
          ) : null,
        )}

        {/* 범례 */}
        {Kinds.map((K, i) =>
          K.shown ? (
            <g key={`lg${K.kind}`} transform={`translate(${X0} ${16 + i * 20})`}>
              <line x1={0} x2={18} y1={-4} y2={-4} stroke={K.color} strokeWidth={2.5} />
              <text x={24} y={0} fill={Fg} fontSize={12}>
                {K.name}
              </text>
              <text x={150} y={0} fill={Dim} fontSize={12} fontFamily={Mono}>
                {K.formula}
              </text>
            </g>
          ) : null,
        )}
      </svg>

      <div style={{ padding: '2px 16px 0', color: Fg, fontSize: 13, display: 'grid', gap: 2 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', fontFamily: Mono }}>
          <span>
            {Lab.g} = {G.toFixed(2)}
          </span>
          {Kinds.map((K) =>
            K.shown ? (
              <span key={K.kind} style={{ color: K.color }}>
                {K.name} {Lab.s} = {fmt(throughput(K.kind, G))}
              </span>
            ) : null,
          )}
        </div>
        <input type="range" min={0} max={GMax} step={0.05} value={G} aria-label={Lab.g} onChange={(e) => setG(Number(e.target.value))} style={{ width: '100%', height: 40, margin: 0, accentColor: Point, touchAction: 'manipulation' }} />
      </div>
    </div>
  )
}
