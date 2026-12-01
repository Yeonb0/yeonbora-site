// TCP send window 의 세 포인터 : LastByteAcked ≤ LastByteSent ≤ LastByteWritten (노트 "TCP Sliding Window")
// 포인터 n 은 "byte 1 ~ n 까지" 를 뜻한다 (0 은 아직 없음)

export interface WindowState {
  // 가장 최근 ACK 받은 byte (window 왼쪽)
  acked: number
  // 가장 최근 보낸 byte (ACK 는 아직)
  sent: number
  // 가장 최근 준비된 byte (window 오른쪽, application 이 쓴 곳)
  written: number
}

export type CellState = 'acked' | 'sent' | 'ready' | 'empty'

export const holds = (S: WindowState) => S.acked <= S.sent && S.sent <= S.written

// 처음 값을 순서가 맞도록 다듬는다 : written 을 먼저 정하고 sent · acked 가 그 아래로 눌린다
export function initial(S: WindowState, total: number): WindowState {
  const Written = Math.max(0, Math.min(Math.round(S.written), total))
  const Sent = Math.max(0, Math.min(Math.round(S.sent), Written))
  const Acked = Math.max(0, Math.min(Math.round(S.acked), Sent))
  return { acked: Acked, sent: Sent, written: Written }
}

// 쓰기 : application 이 byte 를 더 준비한다
export const write = (S: WindowState, n: number, total: number): WindowState => ({ ...S, written: Math.min(S.written + n, total) })

// 보내기 : 준비된 byte 까지만 보낸다
export const send = (S: WindowState, n: number): WindowState => ({ ...S, sent: Math.min(S.sent + n, S.written) })

// ACK : 보낸 byte 까지만 ACK 를 받는다 (window 가 따라 민다)
export const ack = (S: WindowState, n: number): WindowState => ({ ...S, acked: Math.min(S.acked + n, S.sent) })

// byte i (1 부터) 가 어느 상태인지
export function cellState(S: WindowState, i: number): CellState {
  if (i <= S.acked) return 'acked'
  if (i <= S.sent) return 'sent'
  if (i <= S.written) return 'ready'
  return 'empty'
}
