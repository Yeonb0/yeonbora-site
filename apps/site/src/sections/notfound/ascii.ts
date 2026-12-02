// 404 화면의 아스키 숫자 : 프로필 행성과 같은 문자 밝기 (Ramp) 로 "404" 를 그린다
// 글꼴로 그리면 기기마다 모양이 달라져 선분 · 타원 고리로 숫자를 만들고, 칸마다 숫자 선까지의 거리로 칠한다
// 마우스 쪽에서 빛이 오고, 커서가 지나가면 문자가 흩어졌다가 용수철처럼 제자리로 돌아온다
import { Ramp } from '../profile/planet'

export interface Cell {
  // 제자리 (칸 좌표)
  hx: number
  hy: number
  // 지금 위치 · 속도
  x: number
  y: number
  vx: number
  vy: number
  // 숫자 선 가운데일수록 1 (가장자리는 옅게)
  a: number
}

export interface Star {
  x: number
  y: number
  phase: number
}

export interface Pointer {
  x: number
  y: number
}

export interface Light {
  x: number
  y: number
}

export const Cols = 96
export const Rows = 40

// 화면 좌표 : 문자 칸은 세로가 가로의 두 배라 가로는 칸 수의 절반을 한 단위로 본다
const VW = Cols / 2
// 숫자 하나의 폭 · 높이와 사이 간격, 선 굵기 (반지름)
const DigitW = 12
const DigitH = 26
const Gap = 3
const Stroke = 2.3

const segment = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
  const Dx = bx - ax
  const Dy = by - ay
  const T = Math.max(0, Math.min(1, ((px - ax) * Dx + (py - ay) * Dy) / (Dx * Dx + Dy * Dy)))
  return Math.hypot(px - (ax + T * Dx), py - (ay + T * Dy))
}

// 타원 고리 (가운데 선) 까지의 대략적인 거리 : |f| / |∇f|
const ring = (px: number, py: number, cx: number, cy: number, rx: number, ry: number): number => {
  const Dx = px - cx
  const Dy = py - cy
  const F = (Dx * Dx) / (rx * rx) + (Dy * Dy) / (ry * ry) - 1
  const G = Math.hypot((2 * Dx) / (rx * rx), (2 * Dy) / (ry * ry)) || 1
  return Math.abs(F) / G
}

const four = (px: number, py: number, x0: number, top: number): number => {
  const Stem = x0 + DigitW - 3.5
  const Bar = top + DigitH * 0.66
  return Math.min(
    segment(px, py, Stem, top, Stem, top + DigitH),
    segment(px, py, Stem, top, x0 + 0.8, Bar),
    segment(px, py, x0 + 0.8, Bar, x0 + DigitW, Bar),
  )
}

const zero = (px: number, py: number, x0: number, top: number): number =>
  ring(px, py, x0 + DigitW / 2, top + DigitH / 2, DigitW / 2 - Stroke + 0.6, DigitH / 2 - Stroke + 0.6)

// "404" 를 이루는 칸 목록
export const buildCells = (): Cell[] => {
  const Total = DigitW * 3 + Gap * 2
  const X0 = (VW - Total) / 2
  const Top = (Rows - DigitH) / 2
  const Xs = [X0, X0 + DigitW + Gap, X0 + (DigitW + Gap) * 2]
  const Out: Cell[] = []
  for (let y = 0; y < Rows; y++) {
    for (let x = 0; x < Cols; x++) {
      const Px = (x + 0.5) / 2
      const Py = y + 0.5
      const D = Math.min(four(Px, Py, Xs[0], Top), zero(Px, Py, Xs[1], Top), four(Px, Py, Xs[2], Top))
      if (D < Stroke) Out.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, a: 0.55 + 0.45 * (1 - D / Stroke) })
    }
  }
  return Out
}

// 별 자리 : 칸마다 고정된 난수로 정한다 (새로고침해도 같은 하늘)
export const buildStars = (count = 70): Star[] => {
  const Out: Star[] = []
  let Seed = 404
  const rnd = () => ((Seed = (Seed * 16807) % 2147483647) - 1) / 2147483646
  while (Out.length < count) {
    const S = { x: Math.floor(rnd() * Cols), y: Math.floor(rnd() * Rows), phase: rnd() * 6.28 }
    if (!Out.some((o) => o.x === S.x && o.y === S.y)) Out.push(S)
  }
  return Out
}

// 커서 주변 문자를 밀어내고, 용수철로 제자리에 돌려놓는다. 아직 움직이는 문자가 있으면 true
export const step = (cells: Cell[], p: Pointer | null): boolean => {
  let Moving = false
  for (const C of cells) {
    if (p) {
      const Dx = C.x - p.x
      const Dy = (C.y - p.y) * 2
      const D = Math.hypot(Dx, Dy)
      if (D < 9) {
        const F = (9 - D) / 9
        C.vx += (Dx / (D || 1)) * F * 0.9
        C.vy += (Dy / (D || 1)) * F * 0.45
      }
    }
    C.vx = (C.vx + (C.hx - C.x) * 0.06) * 0.82
    C.vy = (C.vy + (C.hy - C.y) * 0.06) * 0.82
    C.x += C.vx
    C.y += C.vy
    if (Math.abs(C.vx) + Math.abs(C.vy) + Math.abs(C.hx - C.x) + Math.abs(C.hy - C.y) > 0.02) Moving = true
    else {
      C.x = C.hx
      C.y = C.hy
      C.vx = C.vy = 0
    }
  }
  return Moving
}

// 한 장면 : 별은 <span class="star"> 로 감싸 노랑 포인트를 준다 (행성과 같은 규칙)
export const render = (cells: Cell[], stars: Star[], t: number, light: Light): string => {
  const G: string[][] = Array.from({ length: Rows }, () => Array<string>(Cols).fill(' '))
  for (const S of stars) {
    const B = Math.sin(t / 700 + S.phase)
    if (B > 0.2) G[S.y][S.x] = `<span class="star">${B > 0.85 ? '*' : '.'}</span>`
  }
  for (const C of cells) {
    const X = Math.round(C.x)
    const Y = Math.round(C.y)
    if (X < 0 || Y < 0 || X >= Cols || Y >= Rows) continue
    // 빛 : 마우스 쪽 면이 밝고, 표면에 느린 물결이 지나간다
    const Nx = (C.hx - Cols / 2) / (Cols / 2)
    const Ny = (C.hy - Rows / 2) / (Rows / 2)
    const Lit = 0.55 + 0.35 * (Nx * light.x + Ny * light.y) + 0.12 * Math.sin(C.hx * 0.35 + C.hy * 0.5 - t / 500)
    const K = Math.max(1, Math.min(Ramp.length - 1, Math.round(Lit * C.a * (Ramp.length - 1))))
    G[Y][X] = Ramp[K]
  }
  return G.map((R) => R.join('')).join('\n')
}
