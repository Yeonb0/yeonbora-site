// Binary Exponential Backoff : 충돌마다 K++ → 0 ~ 2^K-1 중 R 뽑기 → T × R 대기, K > Kmax 면 포기

// 노트 : K_max = 15
export const KMax = 15

// 씨앗 값으로 같은 열을 다시 만드는 난수 (mulberry32)
export function rng(seed: number): () => number {
  let a = Math.floor(seed) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Round {
  k: number
  // 범위의 끝 2^K - 1
  max: number
  r: number
}

// 충돌이 collisions 번 이어질 때 라운드마다 뽑은 R (K > KMax 가 되는 충돌에서는 뽑지 않고 포기)
export function backoffRounds(collisions: number, seed: number): { Rounds: Round[]; gaveUp: boolean } {
  const Rand = rng(seed)
  const Rounds: Round[] = []
  for (let k = 1; k <= collisions; k++) {
    if (k > KMax) return { Rounds, gaveUp: true }
    const max = 2 ** k - 1
    Rounds.push({ k, max, r: Math.floor(Rand() * (max + 1)) })
  }
  return { Rounds, gaveUp: false }
}

export type SceneKind = 'range' | 'draw' | 'success' | 'giveup'
export interface Scene {
  kind: SceneKind
  // 이 장면까지 보이는 라운드 수 (K)
  round: number
}

export function backoffScenes(collisions: number, seed: number): Scene[] {
  const { Rounds, gaveUp } = backoffRounds(collisions, seed)
  const Out: Scene[] = []
  for (const r of Rounds) {
    Out.push({ kind: 'range', round: r.k }, { kind: 'draw', round: r.k })
  }
  Out.push(gaveUp ? { kind: 'giveup', round: Rounds.length } : { kind: 'success', round: Rounds.length })
  return Out
}
