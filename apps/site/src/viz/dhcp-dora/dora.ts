// DHCP DORA : DISCOVER · OFFER · REQUEST · ACK 네 메시지
export type Side = 'client' | 'server'
export interface Msg {
  name: 'DISCOVER' | 'OFFER' | 'REQUEST' | 'ACK'
  from: Side
  to: Side
  cast: 'broadcast' | 'unicast'
}

export const DoraMsgs: Msg[] = [
  { name: 'DISCOVER', from: 'client', to: 'server', cast: 'broadcast' },
  { name: 'OFFER', from: 'server', to: 'client', cast: 'unicast' },
  { name: 'REQUEST', from: 'client', to: 'server', cast: 'broadcast' },
  { name: 'ACK', from: 'server', to: 'client', cast: 'unicast' },
]

export interface DoraFrame {
  // 지금까지 보낸 메시지 수 (0 은 시작 장면)
  shown: number
  current: Msg | null
}

export function doraFrames(): DoraFrame[] {
  return [{ shown: 0, current: null }, ...DoraMsgs.map((m, i) => ({ shown: i + 1, current: m }))]
}
