// IPv4 · prefix bit 계산 : subnet-mask · longest-prefix · route-aggregation · prefix-routing 이 함께 쓴다
// 주소는 부호 없는 32 bit 정수 (0 ~ 2^32 - 1)

export interface Prefix {
  addr: number
  len: number
}

export function parseIp(s: string): number | null {
  const M = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s.trim())
  if (!M) return null
  const Parts = M.slice(1).map(Number)
  if (Parts.some((p) => p > 255)) return null
  return ((Parts[0] << 24) | (Parts[1] << 16) | (Parts[2] << 8) | Parts[3]) >>> 0
}

export const formatIp = (n: number): string => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.')

// 32 글자 0 / 1
export const ipBits = (n: number): string => (n >>> 0).toString(2).padStart(32, '0')

// 앞 len bit 가 1 인 마스크
export const maskOf = (len: number): number => (len <= 0 ? 0 : len >= 32 ? 0xffffffff : (0xffffffff << (32 - len)) >>> 0)

// first address : host bit 를 모두 0 으로
export const networkOf = (ip: number, len: number): number => (ip & maskOf(len)) >>> 0

// last address : host bit 를 모두 1 로
export const lastOf = (ip: number, len: number): number => (networkOf(ip, len) | (~maskOf(len) >>> 0)) >>> 0

export const hostCount = (len: number): number => 2 ** (32 - len)

export function parsePrefix(s: string): Prefix | null {
  const M = /^\s*([\d.]+)\s*\/\s*(\d{1,2})\s*$/.exec(s)
  if (!M) return null
  const addr = parseIp(M[1])
  const len = Number(M[2])
  if (addr === null || len > 32) return null
  return { addr, len }
}

export const formatPrefix = (p: Prefix): string => `${formatIp(p.addr)}/${p.len}`

export const prefixRange = (p: Prefix): { first: number; last: number } => ({ first: networkOf(p.addr, p.len), last: lastOf(p.addr, p.len) })

export const contains = (p: Prefix, ip: number): boolean => networkOf(ip, p.len) === networkOf(p.addr, p.len)

// 앞에서부터 같은 bit 수
export function commonLen(a: number, b: number): number {
  const X = (a ^ b) >>> 0
  return X === 0 ? 32 : Math.clz32(X)
}

// 목적지를 포함하는 prefix 중 가장 긴 것의 번호 (없으면 -1, 길이가 같으면 앞의 것)
export function lookup(Table: Prefix[], ip: number): number {
  let Best = -1
  Table.forEach((p, i) => {
    if (contains(p, ip) && (Best < 0 || p.len > Table[Best].len)) Best = i
  })
  return Best
}

// 모두 포함하면서 가장 작은 prefix
export function aggregate(Ps: Prefix[]): Prefix | null {
  if (Ps.length === 0) return null
  const Ranges = Ps.map(prefixRange)
  const First = Math.min(...Ranges.map((r) => r.first))
  const Last = Math.max(...Ranges.map((r) => r.last))
  const len = commonLen(First, Last)
  return { addr: networkOf(First, len), len }
}
