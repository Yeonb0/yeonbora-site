// Hamming (7, 4) : 위치 1 ~ 7, 1 · 2 · 4 가 check bit, 3 · 5 · 6 · 7 이 data bit. 짝수 parity (1 이 짝수 개 → 0)

export const CheckPos = [1, 2, 4]
export const DataPos = [3, 5, 6, 7]

// check bit 가 영향 주는 위치 (자기 자신 제외)
export function covered(c: number): number[] {
  return [1, 2, 3, 4, 5, 6, 7].filter((p) => p !== c && (p & c) !== 0)
}

const BitsRe = /^[01]+$/

// data 4 bit (D3 D5 D6 D7 순) → 7 bit codeword (위치 1 ~ 7 순)
export function encode(Data: string): string {
  if (Data.length !== 4 || !BitsRe.test(Data)) throw new Error('data 는 0 / 1 네 자리')
  const W = new Array<number>(8).fill(0)
  DataPos.forEach((p, i) => (W[p] = Number(Data[i])))
  for (const c of CheckPos) W[c] = covered(c).reduce((s, p) => s ^ W[p], 0)
  return W.slice(1).join('')
}

// [s1, s2, s4] : check 자리까지 포함해 XOR, 0 이면 맞음
export function syndromeBits(Word: string): [number, number, number] {
  const [s1, s2, s4] = CheckPos.map((c) => [1, 2, 3, 4, 5, 6, 7].filter((p) => (p & c) !== 0).reduce((s, p) => s ^ Number(Word[p - 1]), 0))
  return [s1, s2, s4]
}

// 오류가 난 위치 (0 이면 오류 없음)
export function syndrome(Word: string): number {
  const [s1, s2, s4] = syndromeBits(Word)
  return s4 * 4 + s2 * 2 + s1
}

export function flip(Word: string, pos: number): string {
  const W = Word.split('')
  W[pos - 1] = W[pos - 1] === '1' ? '0' : '1'
  return W.join('')
}
