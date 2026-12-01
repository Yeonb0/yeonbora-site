// checksum : 값을 모두 더하고, 넘친 bit 를 되돌려 더하고 (wrapped sum), 1's complement 를 취한다

export const toBin = (n: number, width: number): string => n.toString(2).padStart(width, '0')

export interface WrapRound {
  // 이번에 줄이는 값 · 넘친 위쪽 bit 값 · 아래 bits 값 · 더한 결과
  from: number
  hi: number
  lo: number
  to: number
}

// bits 를 넘은 값이 없어질 때까지 위쪽을 아래에 더한다
export function wrapRounds(value: number, bits: number): { Rounds: WrapRound[]; result: number } {
  const Mask = 2 ** bits - 1
  const Rounds: WrapRound[] = []
  let v = value
  while (v > Mask) {
    const hi = Math.floor(v / 2 ** bits)
    const lo = v & Mask
    Rounds.push({ from: v, hi, lo, to: lo + hi })
    v = lo + hi
  }
  return { Rounds, result: v }
}

// 1's complement : bits 안에서 bit 반전
export const complement = (v: number, bits: number): number => 2 ** bits - 1 - v

export interface Scene {
  Values: number[]
  sum: number
  Rounds: WrapRound[]
  wrapped: number
  // 1's complement : 보내는 쪽은 checksum, 받는 쪽은 0 이어야 오류 없음
  complement: number
}

export function checksumScene(Values: number[], bits: number): Scene {
  const sum = Values.reduce((s, v) => s + v, 0)
  const { Rounds, result } = wrapRounds(sum, bits)
  return { Values, sum, Rounds, wrapped: result, complement: complement(result, bits) }
}

// 받은 값 전부와 checksum 을 더한다
export const receiverScene = (Values: number[], checksum: number, bits: number): Scene => checksumScene([...Values, checksum], bits)
