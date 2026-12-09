// 알고리즘 방 색 · 움직임 (2026-12-02 승인된 BFS 시안) : 현재 · 확정 색은 config 로 조절
import { EaseInOut, EaseOut } from './motion'
export const Panel = '#1e1e1e'
export const Bar = '#1b1b1b'
export const Border = '#2e2e2e'
export const Divider = '#2a2a2a'
export const Fg = '#e6e6e5'
export const Muted = '#9b9b93'
export const Faint = '#8f8f87'
export const Ink = '#191919'
export const Idle = { fill: '#232323', stroke: '#3a3a3a', text: Faint }
export const QueueText = '#f5c7ad'
export const CurStroke = '#f08a52'
export const DoneFill = '#2c3550'
export const EdgeIdle = '#2e2e2e'
export const ChipIdle = { bg: '#262626', border: '#3a3a3a' }

export const Accent = { current: '#d45e20', done: '#5e7ce2' }

// 한 단계 기본 시간 · 끝 장면 시간 (ms)
export const StepMs = 1100
export const HoldMs = 1800

export const Ease = {
  color: EaseInOut,
  pop: 'cubic-bezier(.34,1.56,.64,1)',
  // 나타남 · 사라짐 (opacity) 도 이것
  rise: EaseOut,
}

const Hex = /^#[0-9a-fA-F]{6}$/
export const color = (v: unknown, fallback: string): string => (typeof v === 'string' && Hex.test(v) ? v : fallback)
export const rgba = (hex: string, a: number): string => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')}, ${a})`

export type CellKind = 'idle' | 'range' | 'current' | 'done' | 'out'

export function cellLook(kind: CellKind, current: string, done: string): { fill: string; stroke: string; text: string; opacity: number; scale: number } {
  switch (kind) {
    case 'range':
      return { fill: rgba(current, 0.2), stroke: current, text: QueueText, opacity: 1, scale: 1 }
    case 'current':
      return { fill: current, stroke: CurStroke, text: Ink, opacity: 1, scale: 1.14 }
    case 'done':
      return { fill: DoneFill, stroke: done, text: Fg, opacity: 1, scale: 1 }
    case 'out':
      return { ...Idle, opacity: 0.35, scale: 0.88 }
    default:
      return { ...Idle, opacity: 1, scale: 0.88 }
  }
}
