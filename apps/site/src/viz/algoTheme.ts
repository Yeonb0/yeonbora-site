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

// ---- 시각화 문법 (2026-12-10 G1 승인, docs/design/algo-room/viz-grammar.md 2절) ----
// 위의 옛 토큰 (Notion 다크 + 주황 / 파랑) 은 G3 에서 나머지 시각화를 옮긴 뒤 지운다
import { Role } from './palette'

// 판 색 : palette.ts Role 값만 쓴다. 그림자만 팔레트 밖 (검정 45 %)
export const Grammar = {
  bg: Role.bg,
  fg: Role.fg,
  fg2: Role.fg,
  dim: Role.dim,
  line: Role.line,
  primary: Role.primary,
  point: Role.point,
  onPoint: Role.onPoint,
  navyText: Role.navyText,
  surface: rgba(Role.primary, 0.05),
  grid: rgba(Role.primary, 0.09),
  shadow: 'rgba(0, 0, 0, 0.45)',
  // 도형 외곽선 · 칩 그림자 거리 (px)
  outline: 1.2,
  shadowOffset: 2.5,
} as const

// 숫자 글꼴 (칸 값 · 인덱스 · HUD · 단계 번호) : 엘리스 디지털배움체, 못 불러오면 나눔스퀘어 (2026-12-10 관리자)
export const NumFont = "var(--font-num, 'Elice Digital Baeum', 'NanumSquare', system-ui, sans-serif)"

// 장면 속 요소의 상태 : 여섯 상태 + 끝 장면의 찾은 칸 (주인공 테두리 + 확정 면)
export type StateKey = 'idle' | 'cand' | 'lead' | 'queue' | 'done' | 'gone' | 'found'

export const StateName: Record<StateKey, string> = {
  idle: '대기',
  cand: '후보',
  lead: '주인공',
  queue: '대기열',
  done: '확정',
  gone: '버려짐',
  found: '찾은 칸',
}

export interface StateLook {
  fill: string
  stroke: string
  strokeWidth: number
  dash?: string
  text: string
  opacity: number
}

const IdleLook: StateLook = { fill: rgba(Role.line, 0.35), stroke: Role.line, strokeWidth: 1.2, text: Role.dim, opacity: 1 }

export function stateLook(s: StateKey): StateLook {
  switch (s) {
    case 'cand':
      return { fill: rgba(Role.primary, 0.14), stroke: Role.primary, strokeWidth: 1.2, text: Role.fg, opacity: 1 }
    case 'lead':
      return { fill: rgba(Role.point, 0.16), stroke: Role.point, strokeWidth: 2, text: Role.fg, opacity: 1 }
    case 'queue':
      return { fill: rgba(Role.navyPoint, 0.12), stroke: Role.navyPoint, strokeWidth: 1.5, dash: '4 3', text: Role.navyText, opacity: 1 }
    case 'done':
      return { fill: Role.primaryDeep, stroke: Role.primary, strokeWidth: 1.2, text: Role.fg, opacity: 1 }
    case 'found':
      return { fill: Role.primaryDeep, stroke: Role.point, strokeWidth: 2, text: Role.fg, opacity: 1 }
    case 'gone':
      return { ...IdleLook, opacity: 0.3 }
    default:
      return IdleLook
  }
}

// 아이소메트릭 (문법 4절, 2026-12-10 G2 승인) : 타일 옆면은 보라 2단 (윗면이 가장 밝고 오른쪽 면이 가장 어둡다), 벽은 회색
export const IsoSide = { left: rgba(Role.primary, 0.26), right: rgba(Role.primary, 0.14), stroke: rgba(Role.primary, 0.55) } as const
export const IsoWall = { top: Role.line, left: rgba(Role.line, 0.7), right: rgba(Role.line, 0.45), stroke: '#4A4A4A' } as const
