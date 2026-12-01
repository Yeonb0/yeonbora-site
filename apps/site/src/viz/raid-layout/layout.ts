// RAID 0 · 1 · 4 · 5 블록 배치와 한 요청이 건드리는 디스크 (책 그림 41.1 · 41.3 · 41.4 · 41.7)

export type Level = 0 | 1 | 4 | 5
export type Op = 'read' | 'write'

export interface Cell {
  disk: number
  row: number
  // 데이터 블록 번호 (미러 사본이면 같은 번호) 또는 패리티 (P0 …)
  label: string
  kind: 'data' | 'mirror' | 'parity'
}

export const diskCount = (level: Level) => (level === 4 || level === 5 ? 5 : 4)
// 보여 주는 행 수 : 0 은 4행, 1 은 4행, 4 · 5 는 5행
export const rowCount = (level: Level) => (level === 4 || level === 5 ? 5 : 4)
export const blockCount = (level: Level) => (level === 0 ? 16 : level === 1 ? 8 : 20)

// 한 행의 패리티 디스크 : RAID-4 는 늘 마지막, RAID-5 는 한 칸씩 왼쪽으로 돈다
export const parityDisk = (level: Level, row: number) => (level === 5 ? 4 - (row % 5) : 4)

// 데이터 블록 b 의 자리 (미러가 있으면 사본 자리도)
export function place(level: Level, b: number): { disk: number; row: number; mirror?: number } {
  switch (level) {
    case 0:
      return { disk: b % 4, row: Math.floor(b / 4) }
    case 1: {
      // 쌍 (0, 1) 에 짝수 번호, 쌍 (2, 3) 에 홀수 번호
      const Pair = b % 2
      return { disk: Pair * 2, mirror: Pair * 2 + 1, row: Math.floor(b / 2) }
    }
    case 4:
      return { disk: b % 4, row: Math.floor(b / 4) }
    case 5: {
      const Row = Math.floor(b / 4)
      const P = parityDisk(5, Row)
      // 패리티 디스크 바로 오른쪽부터 돌아가며 채운다
      return { disk: (P + 1 + (b % 4)) % 5, row: Row }
    }
  }
}

export function cells(level: Level): Cell[] {
  const Out: Cell[] = []
  for (let b = 0; b < blockCount(level); b++) {
    const P = place(level, b)
    Out.push({ disk: P.disk, row: P.row, label: String(b), kind: 'data' })
    if (P.mirror !== undefined) Out.push({ disk: P.mirror, row: P.row, label: String(b), kind: 'mirror' })
  }
  if (level === 4 || level === 5) for (let r = 0; r < 5; r++) Out.push({ disk: parityDisk(level, r), row: r, label: `P${r}`, kind: 'parity' })
  return Out
}

export interface Touch {
  disk: number
  row: number
  // 이 칸에서 일어나는 I/O (읽기 · 쓰기 횟수)
  reads: number
  writes: number
}

// 요청 하나가 건드리는 칸 : 읽기는 데이터 칸 하나 (미러는 앞 사본), 쓰기는 미러면 두 사본,
// 패리티면 옛 데이터 · 옛 패리티를 읽고 새 데이터 · 새 패리티를 쓴다 (작은 쓰기, I/O 4번)
export function touches(level: Level, b: number, op: Op): Touch[] {
  const P = place(level, b)
  const D: Touch = { disk: P.disk, row: P.row, reads: 0, writes: 0 }
  if (op === 'read') return [{ ...D, reads: 1 }]
  if (level === 0) return [{ ...D, writes: 1 }]
  if (level === 1) return [{ ...D, writes: 1 }, { disk: P.mirror as number, row: P.row, reads: 0, writes: 1 }]
  return [
    { ...D, reads: 1, writes: 1 },
    { disk: parityDisk(level, P.row), row: P.row, reads: 1, writes: 1 },
  ]
}

// 디스크마다 I/O 횟수의 합
export function load(level: Level, reqs: { b: number; op: Op }[]): number[] {
  const L = Array<number>(diskCount(level)).fill(0)
  for (const r of reqs) for (const t of touches(level, r.b, r.op)) L[t.disk] += t.reads + t.writes
  return L
}

// 두 요청이 같은 디스크를 쓰는 디스크 번호 (서로 기다려야 함)
export function conflicts(level: Level, reqs: { b: number; op: Op }[]): number[] {
  const Seen = reqs.map((r) => new Set(touches(level, r.b, r.op).map((t) => t.disk)))
  const Out: number[] = []
  for (let d = 0; d < diskCount(level); d++) if (Seen.filter((s) => s.has(d)).length > 1) Out.push(d)
  return Out
}
