// 매체 접근 제어 (medium-access-control) 글의 시간 흐름 시각화 공용 조각
// 시계 T 가 일정한 빠르기로 흐르고 (장면 사이에서 멈추지 않음), 그림은 T 까지만 그려진다 (막대는 자라고, 신호는 퍼지고, 화살표는 뻗는다)
// 이전 / 다음은 장면 시각 (marks) 으로 옮기고 멈춘다. reduced-motion 이면 끝 시각에서 멈춘 채 시작 (arq.tsx 의 시계와 같은 규칙)
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { fadeInCss, FadeInClass, tweenMs } from './motion'
import { Role } from './palette'
import { SceneNotes } from './SceneNote'
import { StepControls } from './StepControls'
import type { StepAction } from './steps'
import type { VizProps } from './types'
import { useReducedMotion } from './useReducedMotion'

const { bg: Bg, fg: Fg, primary: Primary } = Role
export const Halo = { paintOrder: 'stroke', stroke: Bg, strokeWidth: 4, strokeLinejoin: 'round' } as const
export const Mono = 'ui-monospace, monospace'

const HoldMs = 2800
const Eps = 1e-6

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p

export interface Clock {
  T: number
  k: number
  last: number
  playing: boolean
  dispatch: (a: StepAction) => void
  // 이 시각을 지났는가
  now: (t: number) => boolean
  // 막대 끝 : t0 ~ t1 중 지금까지 그려진 끝
  upto: (t0: number, t1: number) => number
  // 0 ~ 1 진행도
  part: (t0: number, t1: number) => number
}

// marks : 장면 시각 (오름차순, 첫 값이 시작 · 마지막 값이 끝), rate : 속도 1 에서 1 초에 흐르는 시각
export function useClock(marks: number[], rate: number, values: VizProps['values']): Clock {
  const Speed = Number(values.speed) || 1
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const Start = marks[0]
  const End = marks[marks.length - 1]
  const [T, setT] = useState(Reduced ? End : Start)
  const [playing, setPlaying] = useState(!Reduced)
  const Cur = useRef(T)
  Cur.current = T
  useEffect(() => {
    setT(Reduced ? End : Start)
    setPlaying(!Reduced)
  }, [Reduced, Start, End])
  useEffect(() => {
    if (!playing) return
    let Raf = 0
    let Last = performance.now()
    let Held = 0
    const tick = (now: number) => {
      const Dt = Math.min(0.1, (now - Last) / 1000)
      Last = now
      if (Cur.current >= End) {
        Held += Dt * 1000
        if (Held >= HoldMs) {
          if (!Loop) return setPlaying(false)
          Held = 0
          setT(Start)
        }
      } else setT(Math.min(End, Cur.current + Dt * rate * Speed))
      Raf = requestAnimationFrame(tick)
    }
    Raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(Raf)
  }, [playing, Speed, Loop, End, Start, rate])
  const dispatch = (a: StepAction) => {
    if (a.type === 'next') {
      setPlaying(false)
      setT(marks.find((m) => m > Cur.current + Eps) ?? End)
    } else if (a.type === 'prev') {
      setPlaying(false)
      setT([...marks].reverse().find((m) => m < Cur.current - Eps) ?? Start)
    } else if (a.type === 'replay') {
      setT(Start)
      setPlaying(true)
    } else if (a.type === 'toggle') {
      if (playing) setPlaying(false)
      else {
        if (Cur.current >= End - Eps) setT(Start)
        setPlaying(true)
      }
    }
  }
  // 지금 향하는 (또는 머문) 장면
  const K = marks.findIndex((m) => m >= T - Eps)
  return {
    T,
    k: K < 0 ? marks.length - 1 : K,
    last: marks.length - 1,
    playing,
    dispatch,
    now: (t) => T >= t - Eps,
    upto: (t0, t1) => Math.max(t0, Math.min(t1, T)),
    part: (t0, t1) => clamp01((T - t0) / (t1 - t0 || 1)),
  }
}

// 바깥 틀 : 그림 (Panel 하나 이상) + 조작 막대
// notes : 장면마다 한 줄 설명 (clock.k 순서)
export function Shell({ size, clock, notes, children }: { size: number; clock: Clock; notes?: string[]; children: ReactNode }) {
  const Reduced = useReducedMotion()
  return (
    <div style={{ width: `min(${size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      {children}
      {notes && <SceneNotes k={clock.k} notes={notes} reduced={Reduced} />}
      <StepControls k={clock.k} last={clock.last} playing={clock.playing} dispatch={clock.dispatch} accent={Primary} />
    </div>
  )
}

// 그림 한 장 : viewBox 크기 · 원문 alt 대신 aria-label. 새로 생기는 요소는 FadeInClass 로 나타난다
export function Panel({ w, h, aria, grow = 1, min, children }: { w: number; h: number; aria: string; grow?: number; min?: string; children: ReactNode }) {
  return (
    <div style={{ flex: `${grow} 1 ${min ?? '100%'}`, minWidth: 0 }}>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={aria} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(tweenMs(1600, 1))}</style>
        {children}
      </svg>
    </div>
  )
}

// 여러 줄 글자 (\n), 선 위에서도 읽히게 바탕색 테두리
export function Txt({ x, y, t, fill = Fg, size = 13, anchor = 'middle', weight, halo = true, rotate, mono, fade }: { x: number; y: number; t: string; fill?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; halo?: boolean; rotate?: number; mono?: boolean; fade?: boolean }) {
  return (
    <text
      className={fade ? FadeInClass : undefined}
      x={x}
      y={y}
      fill={fill}
      fontSize={size}
      fontWeight={weight}
      fontFamily={mono ? Mono : undefined}
      textAnchor={anchor}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
      style={halo ? Halo : undefined}
    >
      {t.split('\n').map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : size + 2}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

// 아래 첨자 (T_fr · d_1 · C_1) : 앞 글자 + 작은 아래 글자 + 뒤 글자
export function SubTxt({ x, y, parts, fill = Fg, size = 13, anchor = 'middle', halo = true }: { x: number; y: number; parts: (string | [string])[]; fill?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; halo?: boolean }) {
  let Low = false
  return (
    <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} style={halo ? Halo : undefined}>
      {parts.map((p, i) => {
        const Sub = Array.isArray(p)
        const Dy = Sub === Low ? 0 : Sub ? size * 0.3 : -size * 0.3
        Low = Sub
        return (
          <tspan key={i} dy={Dy} fontSize={Sub ? size * 0.72 : size}>
            {Sub ? p[0] : p}
          </tspan>
        )
      })}
    </text>
  )
}

// 화살촉 : 끝점 (x, y) 에서 (dx, dy) 쪽
export function Head({ x, y, dx, dy, color = Fg, size = 8 }: { x: number; y: number; dx: number; dy: number; color?: string; size?: number }) {
  const L = Math.hypot(dx, dy) || 1
  const [ux, uy] = [dx / L, dy / L]
  const [bx, by] = [x - ux * size, y - uy * size]
  const [nx, ny] = [-uy * size * 0.5, ux * size * 0.5]
  return <path d={`M${bx + nx} ${by + ny}L${x} ${y}L${bx - nx} ${by - ny}z`} fill={color} />
}

// 화살표 선 : (x0, y0) → (x1, y1), p (0 ~ 1) 만큼 뻗는다
export function Arrow({ x0, y0, x1, y1, p = 1, color = Fg, width = 1.6, dash, both }: { x0: number; y0: number; x1: number; y1: number; p?: number; color?: string; width?: number; dash?: string; both?: boolean }) {
  if (p <= 0) return null
  const [x, y] = [lerp(x0, x1, p), lerp(y0, y1, p)]
  return (
    <g>
      <line x1={x0} y1={y0} x2={x} y2={y} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <Head x={x} y={y} dx={x1 - x0} dy={y1 - y0} color={color} />
      {both && <Head x={x0} y={y0} dx={x0 - x1} dy={y0 - y1} color={color} />}
    </g>
  )
}

// 빗금 (Busy 구간) : x0 ~ x1, y0 ~ y1 안에 사선
export function Hatch({ x0, x1, y0, y1, color, gap = 9 }: { x0: number; x1: number; y0: number; y1: number; color: string; gap?: number }) {
  const Ls: string[] = []
  for (let y = y0; y < y1; y += gap) Ls.push(`M${x0} ${y}L${x1} ${Math.min(y1, y + (x1 - x0) * 0.9)}`)
  return <path d={Ls.join('')} stroke={color} strokeWidth={1.4} fill="none" />
}

// 중괄호 가로 (위로 열림) : x0 ~ x1, y 에서 위로 튀어나온다 (dir 1 이면 아래로)
export function HBrace({ x0, x1, y, dir = -1, color = Fg }: { x0: number; x1: number; y: number; dir?: 1 | -1; color?: string }) {
  const H = 5 * dir
  const M = (x0 + x1) / 2
  return <path d={`M${x0} ${y}Q${x0} ${y + H} ${x0 + 5} ${y + H}L${M - 4} ${y + H}Q${M} ${y + H} ${M} ${y + H * 2}Q${M} ${y + H} ${M + 4} ${y + H}L${x1 - 5} ${y + H}Q${x1} ${y + H} ${x1} ${y}`} fill="none" stroke={color} strokeWidth={1.3} />
}
