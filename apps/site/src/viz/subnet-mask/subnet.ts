// subnet-mask 시각화가 그리는 네 줄 : IP · mask · 첫 주소 · 끝 주소
import { formatIp, hostCount, ipBits, lastOf, maskOf, networkOf, parseIp } from './ip'

export interface SubnetView {
  len: number
  ipBits: string
  maskBits: string
  firstBits: string
  lastBits: string
  mask: string
  first: string
  last: string
  count: number
}

export function subnetView(ipText: string, len: number): SubnetView | null {
  const Ip = parseIp(ipText)
  if (Ip === null || !Number.isInteger(len) || len < 0 || len > 32) return null
  return {
    len,
    ipBits: ipBits(Ip),
    maskBits: ipBits(maskOf(len)),
    firstBits: ipBits(networkOf(Ip, len)),
    lastBits: ipBits(lastOf(Ip, len)),
    mask: formatIp(maskOf(len)),
    first: formatIp(networkOf(Ip, len)),
    last: formatIp(lastOf(Ip, len)),
    count: hostCount(len),
  }
}
