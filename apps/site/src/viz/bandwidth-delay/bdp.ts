// Bandwidth-Delay Product : bandwidth (bps) × delay (s) = bits, channel 을 가득 채우는 data 양

export const bdpBits = (bps: number, seconds: number): number => bps * seconds

// 그림의 칸 하나가 나타내는 bit : 1 Mbps 로 1 ms 동안 보내는 양
export const UnitBits = 1000

export interface PipeGrid {
  // 줄 수 = bandwidth (Mbps), 칸 수 = delay (ms)
  rows: number
  cols: number
  cells: number
  bits: number
}

export function pipeGrid(mbps: number, ms: number): PipeGrid {
  const Rows = Math.round(mbps)
  const Cols = Math.round(ms)
  const Cells = Rows * Cols
  return { rows: Rows, cols: Cols, cells: Cells, bits: Cells * UnitBits }
}

// 진행도 (0 ~ 1) 에 맞춰 채워진 칸 수
export const filledCells = (cells: number, progress: number): number => Math.floor(cells * Math.min(1, Math.max(0, progress)))
