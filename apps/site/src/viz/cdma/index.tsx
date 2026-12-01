// CDMA : station 4개의 bit 를 눌러 바꾸면 code 를 곱해 합친 channel 값과, 각 code 를 곱해 4 로 나눈 복원값이 바로 나온다
import { useEffect, useMemo, useState } from 'react'
import { tween } from '../motion'
import { Role } from '../palette'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { walsh } from '../walsh-table/walsh'
import { channel, encodeBit, inner, nextBit, recover, spread, toBit, type Bit } from './cdma'

const W = 440
const C = 28
const Gap = 2
const RowH = 50
const BtnH = 44
const Mono = 'ui-monospace, monospace'

// channel 합은 포인트 노랑, 복원된 bit 는 남색
const { bg: Bg, fg: Fg, dim: Dim, line: Line, primary: Primary, primaryDeep: Deep, point: Point, onPoint: OnPoint, navyPoint: Navy, navyText: NavyText } = Role

type Labels = { encode: string; channel: string; decode: string; silent: string; hint: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { encode: L.encode ?? '', channel: L.channel ?? '', decode: L.decode ?? '', silent: L.silent ?? '', hint: L.hint ?? '' }
}

const parseBit = (v: unknown): Bit => (v === '0' ? 0 : v === '1' ? 1 : null)
const num = (v: number) => (v < 0 ? `−${-v}` : v > 0 ? `+${v}` : '0')

export default function Cdma({ values }: VizProps) {
  const Size = Number(values.size) || 480
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()
  const T = tween(Reduced, 220)

  const Init = [values.bit1, values.bit2, values.bit3, values.bit4].map(parseBit)
  const InitKey = Init.join()
  const [Bits, setBits] = useState<Bit[]>(Init)
  useEffect(() => setBits(Init), [InitKey])

  const Codes = useMemo(() => walsh(4), [])
  const Ch = channel(Bits, Codes)
  const N = Codes.length
  const bitText = (b: Bit) => (b === null ? Lab.silent : String(b))

  // 위치
  const BtnX = 34
  const CodeX = 134
  const DcX = 270
  const Top = 18
  const EncY = (i: number) => Top + 20 + i * RowH
  const ChanY = EncY(N) + 6
  const DecTop = ChanY + 46
  const DecRowH = 36
  const DecY = (i: number) => DecTop + 20 + i * DecRowH
  const HintY = DecY(N) + 14
  const H = HintY + 20

  const cell = (key: string, x: number, y: number, v: number, kind: 'code' | 'dc' | 'sum') => {
    const Sum = kind === 'sum'
    return (
      <g key={key}>
        <rect x={x + Gap / 2} y={y} width={C - Gap} height={C} rx={3} strokeWidth={1} strokeDasharray={!Sum && v === 0 ? '3 3' : undefined} style={{ fill: Sum ? Point : v < 0 ? Deep : 'transparent', stroke: Sum ? Point : v === 0 ? Dim : v < 0 ? Primary : Line, transition: T }} />
        <text x={x + C / 2} y={y + C / 2 + 1} fontSize={12} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: Sum ? OnPoint : v === 0 ? Dim : Fg, transition: T }}>
          {num(v)}
        </text>
      </g>
    )
  }

  const toggle = (i: number) => setBits((B) => B.map((b, j) => (j === i ? nextBit(b) : b)))

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`CDMA. station bit ${Bits.map(bitText).join(', ')} → channel ${Ch.map(num).join(' ')}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        {/* 부호화 · 합산 */}
        <text x={16} y={Top + 6} fill={NavyText} fontSize={12} fontWeight={700}>
          {Lab.encode}
        </text>
        <text x={BtnX + 26} y={Top + 20} fill={Dim} fontSize={11} textAnchor="middle">
          bit
        </text>
        <text x={CodeX + (N * C) / 2} y={Top + 20} fill={Dim} fontSize={11} textAnchor="middle">
          code c
        </text>
        <text x={DcX + (N * C) / 2} y={Top + 20} fill={Dim} fontSize={11} textAnchor="middle">
          d × c
        </text>

        {Bits.map((b, i) => {
          const Y = EncY(i) + 8
          const D = encodeBit(b)
          return (
            <g key={`e${i}`}>
              <text x={16} y={Y + BtnH / 2 + 1} fill={Fg} fontSize={14} fontWeight={700} fontFamily={Mono} dominantBaseline="middle">
                {i + 1}
              </text>
              <g role="button" tabIndex={0} aria-label={`station ${i + 1} bit ${bitText(b)}, 누르면 바뀜`} onClick={() => toggle(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle(i))} style={{ cursor: 'pointer', outline: 'none' }}>
                <rect x={BtnX} y={Y} width={52} height={BtnH - 4} rx={8} strokeWidth={2} strokeDasharray={b === null ? '4 3' : undefined} style={{ fill: b === 1 ? Navy : 'transparent', stroke: b === null ? Dim : b === 1 ? NavyText : Primary, transition: T }} />
                <text x={BtnX + 26} y={Y + (BtnH - 4) / 2 + 1} fontSize={b === null ? 12 : 16} fontWeight={700} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: b === null ? Dim : Fg, transition: T }}>
                  {bitText(b)}
                </text>
              </g>
              <text x={BtnX + 52 + 18} y={Y + BtnH / 2 + 1} fontSize={12} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: D === 0 ? Dim : NavyText, transition: T }}>
                {num(D)}
              </text>
              <text x={CodeX - 8} y={Y + BtnH / 2 + 1} fill={Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
                ×
              </text>
              {Codes[i].map((v, j) => cell(`c${i}-${j}`, CodeX + j * C, Y + (BtnH - 4 - C) / 2, v, 'code'))}
              <text x={DcX - 8} y={Y + BtnH / 2 + 1} fill={Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
                =
              </text>
              {spread(b, Codes[i]).map((v, j) => cell(`d${i}-${j}`, DcX + j * C, Y + (BtnH - 4 - C) / 2, v, 'dc'))}
            </g>
          )
        })}

        {/* common channel : 전부 더한 값 */}
        <line x1={DcX} x2={DcX + N * C} y1={ChanY + 2} y2={ChanY + 2} stroke={Dim} strokeWidth={1} />
        <text x={DcX - 8} y={ChanY + 22} fill={Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          Σ
        </text>
        <text x={16} y={ChanY + 22} fill={Fg} fontSize={12} dominantBaseline="middle">
          {Lab.channel}
        </text>
        {Ch.map((v, j) => cell(`s${j}`, DcX + j * C, ChanY + 8, v, 'sum'))}

        {/* 복원 : channel 에 각 code 를 곱해 합하고 4 로 나눈다 */}
        <text x={16} y={DecTop + 6} fill={NavyText} fontSize={12} fontWeight={700}>
          {Lab.decode}
        </text>
        {Codes.map((code, i) => {
          const Y = DecY(i)
          const Sum = inner(Ch, code)
          const V = recover(Ch, code)
          const R = toBit(V)
          const Same = R === Bits[i]
          return (
            <g key={`r${i}`}>
              <text x={16} y={Y + C / 2 + 1} fill={Fg} fontSize={14} fontWeight={700} fontFamily={Mono} dominantBaseline="middle">
                {i + 1}
              </text>
              {code.map((v, j) => cell(`rc${i}-${j}`, 34 + j * C, Y, v, 'code'))}
              <text x={34 + N * C + 8} y={Y + C / 2 + 1} fill={Dim} fontSize={13} textAnchor="middle" dominantBaseline="middle">
                ×
              </text>
              {Ch.map((v, j) => cell(`rp${i}-${j}`, 162 + j * C, Y, v * code[j] + 0, 'dc'))}
              <text x={162 + N * C + 8} y={Y + C / 2 + 1} fontSize={12} fontFamily={Mono} dominantBaseline="middle" style={{ fill: Fg, transition: T }}>
                {`Σ ${num(Sum)}`}
              </text>
              <text x={162 + N * C + 58} y={Y + C / 2 + 1} fontSize={12} fontFamily={Mono} dominantBaseline="middle" style={{ fill: Dim, transition: T }}>
                {`÷${N} = ${num(V)}`}
              </text>
              <g>
                <rect x={W - 16 - 38} y={Y} width={38} height={C} rx={6} strokeWidth={2} style={{ fill: R === 1 ? Navy : 'transparent', stroke: R === null ? Dim : NavyText, transition: T }} />
                <text x={W - 16 - 19} y={Y + C / 2 + 1} fontSize={R === null ? 11 : 14} fontWeight={700} fontFamily={Mono} textAnchor="middle" dominantBaseline="middle" style={{ fill: R === null ? Dim : Fg, transition: T }} aria-label={Same ? '보낸 bit 와 같음' : '보낸 bit 와 다름'}>
                  {bitText(R)}
                </text>
              </g>
            </g>
          )
        })}

        <text x={W / 2} y={HintY} fill={Dim} fontSize={12} textAnchor="middle" dominantBaseline="middle">
          {Lab.hint}
        </text>
      </svg>
    </div>
  )
}
