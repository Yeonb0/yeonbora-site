// Selective Repeat window 크기 : sequence number 가 m bit 이면 window 는 2^(m-1) 이하여야 한다
// 모든 ACK 가 사라진 채 timer 가 끝나 frame 0 을 다시 보낼 때, 수신 window 가 이미 옮겨 가 있어 새 frame 으로 착각하는지 본다

export const maxWindow = (m: number) => 2 ** (m - 1)

// start 부터 size 칸 (번호는 mod 로 돈다)
export const windowSet = (start: number, size: number, mod: number): number[] => Array.from({ length: size }, (_, i) => (start + i) % mod)

export type SrKind = 'start' | 'moved' | 'resend' | 'result'

export interface SrScene {
  kind: SrKind
  sendWin: number[]
  recvWin: number[]
  // 채널의 frame 번호 (다시 보낸 옛 frame)
  chip?: number
  // 수신 쪽이 이 frame 을 새 frame 으로 받아들이는지 (result 장면)
  accepted?: boolean
}

export interface SrCase {
  Mod: number
  Max: number
  // 옛 send window 와 새 receive window 에 같이 든 번호
  Overlap: number[]
  Scenes: SrScene[]
}

export function srCase(m: number, w: number): SrCase {
  const Mod = 2 ** m
  if (m < 1 || w < 1 || w > Mod) throw new Error(`window 는 1 ~ ${Mod} 이어야 한다 (${w})`)
  const Old = windowSet(0, w, Mod)
  const New = windowSet(w, w, Mod)
  const Overlap = Old.filter((n) => New.includes(n)).sort((a, b) => a - b)
  // 다시 보내는 것은 ACK 를 못 받은 첫 frame : 번호 0
  const Accepted = New.includes(0)
  return {
    Mod,
    Max: maxWindow(m),
    Overlap,
    Scenes: [
      { kind: 'start', sendWin: Old, recvWin: Old },
      { kind: 'moved', sendWin: Old, recvWin: New },
      { kind: 'resend', sendWin: Old, recvWin: New, chip: 0 },
      { kind: 'result', sendWin: Old, recvWin: New, chip: 0, accepted: Accepted },
    ],
  }
}
