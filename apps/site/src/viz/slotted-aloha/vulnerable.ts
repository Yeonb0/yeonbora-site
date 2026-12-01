// Pure · Slotted ALOHA 의 vulnerable time : 시간은 T_fr 를 단위로 한 값 (tfr 로 크기를 준다)

export interface Span {
  start: number
  end: number
}

// 시각 t 에 보내는 frame 의 vulnerable time
// Pure : 앞 frame 까지 (t - T_fr ~ t + T_fr) = 2 T_fr
export const pureVulnerable = (t: number, tfr: number): Span => ({ start: t - tfr, end: t + tfr })

// Slotted : 중간 시점에 시작하는 frame 이 없어 앞쪽이 사라지고 slot 하나 (t ~ t + T_fr) = T_fr
export const slottedVulnerable = (t: number, tfr: number): Span => ({ start: t, end: t + tfr })

// Pure : 시작이 T_fr 안쪽이면 겹친다 (맞닿기만 하면 겹치지 않음)
export const collidesPure = (target: number, other: number, tfr: number): boolean => Math.abs(other - target) < tfr - 1e-9

// Slotted : 시작은 slot 시작뿐이므로 같은 slot 일 때만 겹친다
export const collidesSlotted = (target: number, other: number): boolean => Math.abs(other - target) < 1e-9

export function overlap(a: Span, b: Span): Span | null {
  const start = Math.max(a.start, b.start)
  const end = Math.min(a.end, b.end)
  return start < end - 1e-9 ? { start, end } : null
}
