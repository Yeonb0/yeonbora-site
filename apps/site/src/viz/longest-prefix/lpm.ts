// longest matching prefix : 목적지와 prefix 를 앞에서부터 비교한다
import { commonLen, contains, lookup, type Prefix } from '../subnet-mask/ip'

// matchLen : 앞에서부터 prefix 안에서 일치하는 bit 수 (포함하면 prefix 길이)
export function compareDest(dest: number, p: Prefix): { contained: boolean; matchLen: number } {
  return { contained: contains(p, dest), matchLen: Math.min(commonLen(dest, p.addr), p.len) }
}

// index : 가장 긴 prefix (없으면 -1), contained : 목적지를 포함하는 prefix 번호들
export function pickLongest(Ps: Prefix[], dest: number): { index: number; contained: number[] } {
  return { index: lookup(Ps, dest), contained: Ps.flatMap((p, i) => (contains(p, dest) ? [i] : [])) }
}
