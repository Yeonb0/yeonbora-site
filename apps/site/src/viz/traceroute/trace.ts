// traceroute : TTL 을 1, 2, 3 … 으로 키워 가며 보내고, hop 마다 돌아오는 ICMP 로 경로를 찾는다
// 노드 번호 : 0 출발, 1 … Routers 라우터, Routers + 1 목적지
export type Kind = 'send' | 'expire' | 'reply'
export type Response = 'exceeded' | 'unreachable'

export interface TraceFrame {
  ttl: number
  kind: Kind
  // 보낸 packet 칩 : 위치 · 보임 · 도착했을 때 남은 TTL
  data: { at: number; show: boolean; left: number }
  // 돌아오는 ICMP 칩
  icmp: { at: number; show: boolean }
  response: Response
  // 지금까지 알아낸 노드 수 (출발 포함)
  found: number
}

// node 번호 n 에 도착했을 때 남은 TTL : router 는 1 씩 줄이고, 목적지는 router 만 지난 값
export function remainingTtl(ttl: number, n: number, routers: number): number {
  return n === routers + 1 ? ttl - routers : ttl - n
}

export function traceFrames(routers: number): TraceFrame[] {
  const Dest = routers + 1
  const Frames: TraceFrame[] = []
  for (let ttl = 1; ttl <= Dest; ttl++) {
    const response: Response = ttl === Dest ? 'unreachable' : 'exceeded'
    const left = remainingTtl(ttl, ttl, routers)
    Frames.push({ ttl, kind: 'send', data: { at: 0, show: true, left: ttl }, icmp: { at: 0, show: false }, response, found: ttl })
    Frames.push({ ttl, kind: 'expire', data: { at: ttl, show: true, left }, icmp: { at: ttl, show: false }, response, found: ttl })
    Frames.push({ ttl, kind: 'reply', data: { at: ttl, show: false, left }, icmp: { at: 0, show: true }, response, found: ttl + 1 })
  }
  return Frames
}
