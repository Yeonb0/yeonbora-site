// NAT : private 주소 ↔ public IP + 생성 port 를 table 에 기록하고, 돌아온 packet 은 port 로 host 를 찾는다
export interface Addr {
  ip: string
  port: number
}
export interface NatEntry {
  lan: Addr
  wan: Addr
}
export type Where = 'host' | 'router' | 'server'
export interface Header {
  src: Addr
  dst: Addr
}
export interface NatFrame {
  at: Where
  header: Header
  table: NatEntry[]
  // 이번 장면에서 바뀐 칸 (src 또는 dst) 과 table 줄 강조
  hl: 'src' | 'dst' | null
  row: boolean
}

export const fmt = (a: Addr) => `${a.ip}:${a.port}`
const same = (a: Addr, b: Addr) => a.ip === b.ip && a.port === b.port

// 나가는 packet : 이미 있는 줄이면 그대로, 없으면 public IP + port 로 새 줄
export function natOut(Table: NatEntry[], lan: Addr, publicIp: string, port: number): { Table: NatEntry[]; wan: Addr } {
  const Found = Table.find((e) => same(e.lan, lan))
  if (Found) return { Table, wan: Found.wan }
  const wan = { ip: publicIp, port }
  return { Table: [...Table, { lan, wan }], wan }
}

// 들어오는 packet : table 에 없으면 undefined (밖에서 먼저 접근 X)
export function natIn(Table: NatEntry[], wan: Addr): Addr | undefined {
  return Table.find((e) => same(e.wan, wan))?.lan
}

export interface NatConfig {
  host: Addr
  server: Addr
  publicIp: string
  publicPort: number
}

export function natFrames(c: NatConfig): NatFrame[] {
  const Out = natOut([], c.host, c.publicIp, c.publicPort)
  const Back = natIn(Out.Table, Out.wan) ?? c.host
  const Sent: Header = { src: c.host, dst: c.server }
  const Public: Header = { src: Out.wan, dst: c.server }
  const Reply: Header = { src: c.server, dst: Out.wan }
  const Home: Header = { src: c.server, dst: Back }
  return [
    { at: 'host', header: Sent, table: [], hl: null, row: false },
    { at: 'router', header: Sent, table: Out.Table, hl: null, row: true },
    { at: 'server', header: Public, table: Out.Table, hl: 'src', row: false },
    { at: 'router', header: Reply, table: Out.Table, hl: null, row: false },
    { at: 'router', header: Reply, table: Out.Table, hl: null, row: true },
    { at: 'host', header: Home, table: Out.Table, hl: 'dst', row: false },
  ]
}
