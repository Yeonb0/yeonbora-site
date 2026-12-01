// HARQ soft combining : 같은 bit 를 두 번 받아 (잡음이 다름) 신호를 합쳐 판정한다
// bit 1 → +1, bit 0 → -1 신호에 잡음을 더해 받는다. 판정은 부호

// 같은 seed 면 같은 난수
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 평균 0, 표준편차 sigma 인 잡음 (Box-Muller)
export function noise(n: number, seed: number, sigma: number): number[] {
  const Rand = mulberry32(seed * 7919 + 13)
  return Array.from({ length: n }, () => {
    const u = Math.max(Rand(), 1e-9)
    const v = Rand()
    return sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  })
}

export const hard = (y: number): 0 | 1 => (y > 0 ? 1 : 0)

export interface Sim {
  Sent: number[]
  Rx1: number[]
  Rx2: number[]
  // 두 수신의 평균
  Comb: number[]
  // 판정이 틀린 bit 위치
  Err1: number[]
  Err2: number[]
  ErrC: number[]
}

export function simulate(Bits: string, seed: number, sigma: number): Sim {
  const Sent = Bits.split('').map((b) => (b === '1' ? 1 : -1))
  const N1 = noise(Sent.length, seed, sigma)
  // 재전송은 다른 잡음
  const N2 = noise(Sent.length, seed + 1000, sigma)
  const Rx1 = Sent.map((s, i) => s + N1[i])
  const Rx2 = Sent.map((s, i) => s + N2[i])
  const Comb = Rx1.map((y, i) => (y + Rx2[i]) / 2)
  const Wrong = (Rx: number[]) => Rx.map((y, i) => (hard(y) !== hard(Sent[i]) ? i : -1)).filter((i) => i >= 0)
  return { Sent, Rx1, Rx2, Comb, Err1: Wrong(Rx1), Err2: Wrong(Rx2), ErrC: Wrong(Comb) }
}
