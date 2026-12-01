// Walsh table : CDMA code 를 만드는 직교 행렬, W_2N = [[W, W], [W, -W]]

export const isPowerOfTwo = (n: number): boolean => Number.isInteger(n) && n >= 1 && (n & (n - 1)) === 0

// n × n Walsh 행렬 (행 하나가 code 하나)
export function walsh(n: number): number[][] {
  if (!isPowerOfTwo(n)) throw new Error(`Walsh 표 크기는 2 의 거듭제곱이어야 한다 : ${n}`)
  let W: number[][] = [[1]]
  while (W.length < n) {
    W = [
      ...W.map((row) => [...row, ...row]),
      ...W.map((row) => [...row, ...row.map((v) => -v)]),
    ]
  }
  return W
}

export const dot = (a: number[], b: number[]): number => a.reduce((s, v, i) => s + v * b[i], 0)

export type Phase = 'base' | 'copy' | 'flip'
export interface GrowStep {
  n: number
  phase: Phase
}

// 키우는 장면 : 2 × 2 에서 시작해 한 번 키울 때마다 "세 칸에 복사" 와 "오른쪽 아래만 부호 반전"
export function growSteps(maxN: number): GrowStep[] {
  const Out: GrowStep[] = [{ n: 2, phase: 'base' }]
  for (let n = 4; n <= maxN; n *= 2) Out.push({ n, phase: 'copy' }, { n, phase: 'flip' })
  return Out
}

// 한 장면에서 n × n 칸의 값 : 복사 장면은 오른쪽 아래도 아직 반전 전
export function sceneMatrix(S: GrowStep): number[][] {
  if (S.phase === 'base') return walsh(S.n)
  const H = walsh(S.n / 2)
  const m = S.n / 2
  const Sign = S.phase === 'flip' ? -1 : 1
  return Array.from({ length: S.n }, (_, r) => Array.from({ length: S.n }, (_, c) => (r >= m && c >= m ? Sign : 1) * H[r % m][c % m]))
}
