// 송신 · 수신 두 세로줄 사이를 오가는 시퀀스 그림의 공용 조각 (inline SVG)
// 그림마다 viewBox 좌표로 Lane · Msg · Txt … 를 놓는다. 색은 Role CSS 변수 (--fig-*) 를 inline style 로
// 클래스를 쓰지 않으므로 fig-<id>- 규칙과 부딪치지 않고, 한 글에 여러 그림이 있어도 id 가 겹치지 않게 marker 대신 화살촉을 직접 그린다
import type { ReactNode } from 'react'

export type Tone = 'fg' | 'dim' | 'frame' | 'ack' | 'mark'

// 프레임은 주 색 (보라), ACK 은 남색 글자색, 손실 · 타임아웃 같은 표시는 포인트 노랑
export const ToneVar: Record<Tone, string> = {
  fg: 'var(--fig-fg)',
  dim: 'var(--fig-dim)',
  frame: 'var(--fig-primary)',
  ack: 'var(--fig-navy-text)',
  mark: 'var(--fig-point)',
}

const Font = 'inherit'

// 그림 틀 : viewBox 크기와 넓을 때 최대 폭 (em). 좁으면 글 폭에 맞춰 줄어든다
export function Svg({ w, h, max, children }: { w: number; h: number; max: number; children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      style={{ display: 'block', boxSizing: 'border-box', width: '100%', maxWidth: `${max}em`, height: 'auto', margin: '0 auto', padding: '0.6em', borderRadius: '8px', background: 'var(--fig-bg)', fontFamily: Font }}
    >
      {children}
    </svg>
  )
}

// 화살촉 : 끝점 (x, y) 에서 방향 (dx, dy) 쪽을 향한다
export function Head({ x, y, dx, dy, tone = 'fg', size = 9 }: { x: number; y: number; dx: number; dy: number; tone?: Tone; size?: number }) {
  const L = Math.hypot(dx, dy) || 1
  const [ux, uy] = [dx / L, dy / L]
  const [bx, by] = [x - ux * size, y - uy * size]
  const [nx, ny] = [-uy * size * 0.45, ux * size * 0.45]
  return <path d={`M${bx + nx} ${by + ny}L${x} ${y}L${bx - nx} ${by - ny}`} fill="none" style={{ stroke: ToneVar[tone], strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' }} />
}

// 세로줄 (송신 · 수신) : 위에 이름, dashed · 아래 화살표는 선택
export function Lane({ x, y0, y1, label, bottom, dashed, arrow, width = 2.4 }: { x: number; y0: number; y1: number; label?: string; bottom?: string; dashed?: boolean; arrow?: boolean; width?: number }) {
  return (
    <g>
      {label && (
        <text x={x} y={y0 - 10} textAnchor="middle" fontSize={16} style={{ fill: ToneVar.fg }}>
          {label}
        </text>
      )}
      <line x1={x} y1={y0} x2={x} y2={y1} style={{ stroke: ToneVar.fg, strokeWidth: width, strokeDasharray: dashed ? '5 4' : undefined }} />
      {arrow && <Head x={x} y={y1 + 1} dx={0} dy={1} />}
      {bottom && (
        <text x={x} y={y1 + 22} textAnchor="middle" fontSize={16} style={{ fill: ToneVar.fg }}>
          {bottom}
        </text>
      )}
    </g>
  )
}

// 글자 : 선 위에 겹쳐도 읽히게 바탕색 테두리를 두른다
export function Txt({ x, y, t, tone = 'fg', size = 16, anchor = 'middle', rotate, weight, italic }: { x: number; y: number; t: string; tone?: Tone; size?: number; anchor?: 'start' | 'middle' | 'end'; rotate?: number; weight?: number; italic?: boolean }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={weight}
      fontStyle={italic ? 'italic' : undefined}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      style={{ fill: ToneVar[tone], stroke: 'var(--fig-bg)', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' }}
    >
      {t}
    </text>
  )
}

// 메시지 화살표 : (x0, y0) → (x1, y1). label 은 선 가운데 위에 선 기울기를 따라. lost 면 끝에 X 를 그린다
export function Msg({
  x0, y0, x1, y1, label, tone = 'frame', lost, noHead, at = 0.5, side = 'above', tilt = true, size = 16,
}: {
  x0: number; y0: number; x1: number; y1: number; label?: string; tone?: Tone; lost?: boolean; noHead?: boolean
  at?: number; side?: 'above' | 'below'; tilt?: boolean; size?: number
}) {
  const [dx, dy] = [x1 - x0, y1 - y0]
  const Angle = (Math.atan2(dy, dx) * 180) / Math.PI
  // 글자는 거꾸로 서지 않게 -90 ~ 90 도로
  const Rot = Angle > 90 ? Angle - 180 : Angle < -90 ? Angle + 180 : Angle
  const [mx, my] = [x0 + dx * at, y0 + dy * at]
  const L = Math.hypot(dx, dy) || 1
  // 선의 위쪽 법선 (화면 위로)
  let [nx, ny] = [-dy / L, dx / L]
  if (ny > 0) [nx, ny] = [-nx, -ny]
  const Off = side === 'above' ? 7 : -(size + 1)
  const [tx, ty] = [mx + nx * Off, my + ny * Off]
  return (
    <g>
      <line x1={x0} y1={y0} x2={x1} y2={y1} style={{ stroke: ToneVar[tone], strokeWidth: 2 }} />
      {!noHead && !lost && <Head x={x1} y={y1} dx={dx} dy={dy} tone={tone} />}
      {lost && <Cross x={x1} y={y1} />}
      {label && <Txt x={tx} y={ty} t={label} tone={tone} size={size} rotate={tilt ? Rot : undefined} />}
    </g>
  )
}

// 손실 표시 X
export function Cross({ x, y, r = 11 }: { x: number; y: number; r?: number }) {
  return <path d={`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`} style={{ stroke: ToneVar.mark, strokeWidth: 3, strokeLinecap: 'round' }} />
}

// 세로 양쪽 화살표 (대기 · 시간 구간)
export function VSpan({ x, y0, y1, tone = 'fg', both = true }: { x: number; y0: number; y1: number; tone?: Tone; both?: boolean }) {
  return (
    <g>
      <line x1={x} y1={y0} x2={x} y2={y1} style={{ stroke: ToneVar[tone], strokeWidth: 2 }} />
      <Head x={x} y={y1} dx={0} dy={1} tone={tone} />
      {both && <Head x={x} y={y0} dx={0} dy={-1} tone={tone} />}
    </g>
  )
}

// 중괄호 } : x 에서 오른쪽으로 튀어나온다 (dir -1 이면 왼쪽)
export function Brace({ x, y0, y1, dir = 1, tone = 'ack' }: { x: number; y0: number; y1: number; dir?: 1 | -1; tone?: Tone }) {
  const W = 10 * dir
  const M = (y0 + y1) / 2
  const d = `M${x} ${y0}Q${x + W} ${y0} ${x + W} ${y0 + 10}L${x + W} ${M - 8}Q${x + W} ${M} ${x + W * 2} ${M}Q${x + W} ${M} ${x + W} ${M + 8}L${x + W} ${y1 - 10}Q${x + W} ${y1} ${x} ${y1}`
  return <path d={d} fill="none" style={{ stroke: ToneVar[tone], strokeWidth: 2.4 }} />
}

// 아래 첨자 글자 (S_f · R_n) : 본 글자 + 작은 아래 글자
export function Sub({ x, y, t, s, tone = 'fg', size = 16, anchor = 'middle' }: { x: number; y: number; t: string; s: string; tone?: Tone; size?: number; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} style={{ fill: ToneVar[tone] }}>
      {t}
      <tspan fontSize={size * 0.7} dy={size * 0.25}>
        {s}
      </tspan>
    </text>
  )
}

// 일련 번호 칸 줄 : band 는 창 (회색 띠, 칸 번호 a..b), fill 은 칠한 칸, Ptrs 는 칸 위 가리킴
export function Strip({ x, y, Cells, Fill = [], band, Ptrs = [], w = 20, h = 26 }: { x: number; y: number; Cells: string[]; Fill?: number[]; band?: [number, number]; Ptrs?: { i: number; t: string; s: string }[]; w?: number; h?: number }) {
  return (
    <g>
      {band && <rect x={x + band[0] * w - 2} y={y - 5} width={(band[1] - band[0] + 1) * w + 4} height={h + 10} style={{ fill: 'var(--fig-dim)' }} />}
      {Cells.map((c, i) => (
        <g key={i}>
          <rect x={x + i * w} y={y} width={w} height={h} style={{ fill: Fill.includes(i) ? 'var(--fig-point)' : 'var(--fig-bg)', stroke: ToneVar.fg, strokeWidth: 1.2 }} />
          <text x={x + i * w + w / 2} y={y + h / 2 + 6} textAnchor="middle" fontSize={16} style={{ fill: Fill.includes(i) ? 'var(--fig-on-point)' : ToneVar.fg }}>
            {c}
          </text>
        </g>
      ))}
      {Ptrs.map((q, k) => (
        <g key={`p${k}`}>
          <line x1={x + q.i * w + 2} y1={y - 5} x2={x + q.i * w + 2} y2={y - 16} style={{ stroke: ToneVar.fg, strokeWidth: 1.2 }} />
          <Sub x={x + q.i * w + 2} y={y - 21} t={q.t} s={q.s} size={15} />
        </g>
      ))}
    </g>
  )
}

// 타이머 : 시작 원 (남색) 과 끝 점 (노랑) 을 잇는 세로줄
export function Timer({ x, y0, y1, label, top, size = 16 }: { x: number; y0: number; y1: number; label?: string; top?: string; size?: number }) {
  return (
    <g>
      <line x1={x} y1={y0} x2={x} y2={y1} style={{ stroke: ToneVar.fg, strokeWidth: 2.4 }} />
      <circle cx={x} cy={y0} r={13} style={{ fill: 'var(--fig-navy-point)', stroke: ToneVar.fg, strokeWidth: 1.5 }} />
      <path d={`M${x} ${y0 - 7}V${y0}L${x + 5} ${y0 + 4}`} fill="none" style={{ stroke: ToneVar.fg, strokeWidth: 1.8, strokeLinecap: 'round' }} />
      <circle cx={x} cy={y1} r={5} style={{ fill: ToneVar.mark }} />
      {top && <Txt x={x} y={y0 - 20} t={top} size={size} />}
      {label && <Txt x={x} y={y1 + 22} t={label} size={size} />}
    </g>
  )
}

// 글자 상자 (예 : Correctly discarded) : 포인트 노랑 바탕
export function Box({ x, y, w, Lines, size = 16 }: { x: number; y: number; w: number; Lines: string[]; size?: number }) {
  const H = Lines.length * (size + 4) + 12
  return (
    <g>
      <rect x={x} y={y} width={w} height={H} rx={3} style={{ fill: 'var(--fig-point)' }} />
      {Lines.map((l, i) => (
        <text key={i} x={x + w / 2} y={y + 6 + (i + 1) * (size + 4) - 4} textAnchor="middle" fontSize={size} style={{ fill: 'var(--fig-on-point)' }}>
          {l}
        </text>
      ))}
    </g>
  )
}

// 위 첨자가 붙은 글자 (2^m 등) : t 뒤에 작은 위 글자 sup, 그 뒤 rest
export function Sup({ x, y, t, sup, rest = '', tone = 'fg', size = 16, anchor = 'start' }: { x: number; y: number; t: string; sup: string; rest?: string; tone?: Tone; size?: number; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} style={{ fill: ToneVar[tone] }}>
      {t}
      <tspan fontSize={size * 0.7} dy={-size * 0.4}>
        {sup}
      </tspan>
      {rest && <tspan dy={size * 0.4}>{rest}</tspan>}
    </text>
  )
}
