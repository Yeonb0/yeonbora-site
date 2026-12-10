// 아이소메트릭 그리기 (문법 4절) : 투영 · 상자 세 면 · 뒤에서 앞으로 그리는 순서
export type Pt = [number, number]
export type Project = (x: number, y: number, z: number) => Pt

// x = 열 (오른쪽 아래), y = 행 (왼쪽 아래), z = 높이. 한 화면에 S 하나
export const iso =
  (S: number): Project =>
  (x, y, z) => [(x - y) * S * 0.866, (x + y) * S * 0.5 - z * S]

// 상자 하나 = 윗면 · 왼쪽 면 · 오른쪽 면 (그리는 순서는 왼쪽 → 오른쪽 → 윗면)
export function boxFaces(P: Project, x: number, y: number, z0: number, w: number, d: number, h: number): { top: Pt[]; left: Pt[]; right: Pt[] } {
  const Z = z0 + h
  return {
    top: [P(x, y, Z), P(x + w, y, Z), P(x + w, y + d, Z), P(x, y + d, Z)],
    left: [P(x, y + d, Z), P(x + w, y + d, Z), P(x + w, y + d, z0), P(x, y + d, z0)],
    right: [P(x + w, y, Z), P(x + w, y + d, Z), P(x + w, y + d, z0), P(x + w, y, z0)],
  }
}

// 행 + 열이 작은 칸 (뒤) 부터
export function drawOrder(rows: number, cols: number): [r: number, c: number][] {
  const Out: [number, number][] = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) Out.push([r, c])
  return Out.sort((a, b) => a[0] + a[1] - (b[0] + b[1]))
}

// 무대 폭에 맞춘 S : 격자 폭 = (행 + 열) * 0.866 * S, 양옆 14 px 여백
export function isoScale(w: number, rows: number, cols: number, min = 26, max = 46): number {
  return Math.max(min, Math.min(max, Math.floor((w - 28) / ((rows + cols) * 0.866))))
}

export const points = (P: Pt[]) => P.map((p) => p.map((v) => Math.round(v * 10) / 10).join(',')).join(' ')
