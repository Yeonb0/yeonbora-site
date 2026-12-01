// 2.4GHz Wi-Fi channel : 한 channel 당 20MHz, channel 마다 5MHz 씩 이동 (노트 값 그대로)

export const ChannelWidth = 20
export const ChannelStep = 5
// channel 1 의 시작 주파수 (MHz)
const Base = 2402

export function channelRange(n: number): [number, number] {
  const Lo = Base + (n - 1) * ChannelStep
  return [Lo, Lo + ChannelWidth]
}

export type Relation = 'overlap' | 'touch' | 'clear'

// 두 channel 의 관계 : 겹침 · 딱 붙음 · 떨어짐
export function channelRelation(a: number, b: number): Relation {
  const Gap = Math.abs(a - b) * ChannelStep
  if (Gap < ChannelWidth) return 'overlap'
  return Gap === ChannelWidth ? 'touch' : 'clear'
}

// 겹치는 구간 [시작, 끝] : 딱 붙으면 시작 = 끝, 떨어져 있으면 null
export function contact(a: number, b: number): [number, number] | null {
  const [A0, A1] = channelRange(a)
  const [B0, B1] = channelRange(b)
  const Lo = Math.max(A0, B0)
  const Hi = Math.min(A1, B1)
  return Lo <= Hi ? [Lo, Hi] : null
}

// 1 번부터 차례로 골라 서로 겹치지도 붙지도 않는 channel 모음
export function nonOverlapping(total: number): number[] {
  const Picked: number[] = []
  for (let n = 1; n <= total; n++) {
    if (Picked.every((p) => channelRelation(p, n) === 'clear')) Picked.push(n)
  }
  return Picked
}
