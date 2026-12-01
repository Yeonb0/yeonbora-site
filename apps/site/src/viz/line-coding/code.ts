// line coding : bit 열을 반 칸 단위 level 열로 바꾼다 (+1 = +V, -1 = -V)
// 규칙은 wiki NRZ-L · NRZ-I · Manchester Encoding 노트 그대로

export type Scheme = 'nrz-l' | 'nrz-i' | 'manchester'
export type Level = 1 | -1

export const Schemes: Scheme[] = ['nrz-l', 'nrz-i', 'manchester']
export const SchemeName: Record<Scheme, string> = { 'nrz-l': 'NRZ-L', 'nrz-i': 'NRZ-I', manchester: 'Manchester' }

export function encode(s: Scheme, bits: string): Level[] {
  if (!/^[01]*$/.test(bits)) throw new Error(`bit 는 0 · 1 만 (${bits})`)
  const Out: Level[] = []
  // NRZ-I 는 +V 에서 시작한다
  let Cur: Level = 1
  for (const b of bits) {
    if (s === 'nrz-l') {
      const L: Level = b === '0' ? 1 : -1
      Out.push(L, L)
    } else if (s === 'nrz-i') {
      if (b === '1') Cur = Cur === 1 ? -1 : 1
      Out.push(Cur, Cur)
    } else {
      // 가운데 전이 : 0 은 위 -> 아래, 1 은 아래 -> 위
      Out.push(b === '0' ? 1 : -1, b === '0' ? -1 : 1)
    }
  }
  return Out
}
