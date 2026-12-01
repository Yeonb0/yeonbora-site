// 2차원 parity : 행마다 row parity, 열마다 column parity, 모서리 1 bit. 짝수 parity (1 이 짝수 개 → 0)

export type Cell = [number, number]
export type Verdict = 'ok' | 'fixable' | 'detected' | 'missed'

const odd = (Bits: number[]) => Bits.reduce((s, b) => s ^ b, 0) === 1

// data 행 문자열들 → (R + 1) × (C + 1) 격자 (맨 아래 행 = column parity, 맨 오른쪽 열 = row parity)
export function encode2d(Rows: string[]): number[][] {
  if (Rows.length === 0 || Rows.some((r) => !/^[01]+$/.test(r) || r.length !== Rows[0].length)) throw new Error('행 길이가 다르거나 0 / 1 이 아님')
  const B = Rows.map((r) => {
    const Bits = r.split('').map(Number)
    return [...Bits, Bits.reduce((s, b) => s ^ b, 0)]
  })
  B.push(B[0].map((_, c) => B.reduce((s, row) => s ^ row[c], 0)))
  return B
}

export interface Check {
  Received: number[][]
  // parity 가 맞지 않는 행 · 열 (parity 행 · 열 포함)
  BadRows: number[]
  BadCols: number[]
  verdict: Verdict
  // 1 bit 오류로 보고 짚은 칸
  at?: Cell
}

// 바뀐 칸 (Flips, 같은 칸을 두 번 바꾸면 원래대로) 을 받은 쪽에서 검사
export function check2d(Block: number[][], Flips: Cell[]): Check {
  const Received = Block.map((r) => [...r])
  const Changed = new Set<string>()
  for (const [r, c] of Flips) {
    Received[r][c] ^= 1
    const Key = `${r},${c}`
    if (Changed.has(Key)) Changed.delete(Key)
    else Changed.add(Key)
  }
  const BadRows = Received.map((row, r) => (odd(row) ? r : -1)).filter((r) => r >= 0)
  const BadCols = Received[0].map((_, c) => (odd(Received.map((row) => row[c])) ? c : -1)).filter((c) => c >= 0)
  if (BadRows.length === 0 && BadCols.length === 0) return { Received, BadRows, BadCols, verdict: Changed.size ? 'missed' : 'ok' }
  // 한 곳만 바뀌었을 때만 교정할 수 있다
  if (Changed.size === 1 && BadRows.length === 1 && BadCols.length === 1) return { Received, BadRows, BadCols, verdict: 'fixable', at: [BadRows[0], BadCols[0]] }
  return { Received, BadRows, BadCols, verdict: 'detected' }
}
