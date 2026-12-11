// 격자 · 큐 줄 배치 : 무대 폭 (px) 에 맞춰 S 하나를 고른다 (360 px 화면에서도 글자 크기 유지)
import { iso, isoScale, type Project } from '../grammar/iso'
import type { Grid } from './bfs'

export interface Layout {
  S: number
  // 무대 좌표로 옮긴 투영
  P: Project
  h: number
  // 격자 앞 꼭짓점 y · 큐 줄 가운데 y
  bottom: number
  qy: number
  chipW: number
  curX: number
  qx: (i: number) => number
  // 칸 숫자 크기
  font: number
}

// 타일 · 벽 높이, 주인공 칸이 떠오르는 높이 (S 배)
export const TileH = 0.2
export const WallH = 0.4
export const Lift = 0.25

export function layout(w: number, G: Grid): Layout {
  const S = isoScale(w, G.rows, G.cols)
  const Base = iso(S)
  // 격자 가로 가운데를 무대 가운데에, 뒤 꼭짓점 위에 출발 칩 자리
  const Ox = w / 2 - ((G.cols - G.rows) / 2) * S * 0.866
  const Oy = 46
  const P: Project = (x, y, z) => {
    const [a, b] = Base(x, y, z)
    return [a + Ox, b + Oy]
  }
  const Bottom = Oy + (G.rows + G.cols) * S * 0.5
  const Qy = Bottom + 56
  const ChipW = 50
  const Gap = 8
  const CurX = (w < 420 ? 14 : Math.max(14, w / 2 - 200)) + 30 + ChipW / 2
  const Q0 = CurX + ChipW + 40
  return {
    S,
    P,
    h: Qy + 30,
    bottom: Bottom,
    qy: Qy,
    chipW: ChipW,
    curX: CurX,
    qx: (i) => Q0 + i * (ChipW + Gap),
    font: S < 34 ? 13 : 15,
  }
}
