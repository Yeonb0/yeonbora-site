// 병합 정렬 단계 : 시작 → 반으로 나누기 3번 → 두 덩어리를 합치기 7번 (줄 단위, 왼쪽부터) → 끝
import { eul, wa } from '../josa'

export const Start = [5, 2, 7, 1, 6, 3, 8, 4]

export interface Frame {
  phase: 'start' | 'split' | 'merge' | 'end'
  // Place[id] = [줄, 줄 안 자리] (id 는 Start 의 원래 번호, 줄 r 의 덩어리 크기는 8 >> r)
  Place: [number, number][]
  // 이번 단계에 움직인 id
  active: number[]
  // 합치기 단계의 두 덩어리 값 (합치기 전 순서)
  Left: number[]
  Right: number[]
  // 이번 단계의 덩어리 크기 (나누기 : 나눈 뒤, 합치기 : 합친 뒤)
  size: number
  // 한 번이라도 합쳐진 id
  Merged: boolean[]
  // 입력 값 (id 로 찾는다)
  Values: number[]
}

export function frames(Arr: number[]): Frame[] {
  const N = Arr.length
  const Rows = Math.log2(N)
  let Place: [number, number][] = Arr.map((_, id) => [0, id])
  let Merged: boolean[] = Arr.map(() => false)
  const snap = (phase: Frame['phase'], active: number[], Left: number[], Right: number[], size: number): Frame => ({
    phase,
    Place: Place.map(([r, s]) => [r, s]),
    active,
    Left,
    Right,
    size,
    Merged: [...Merged],
    Values: [...Arr],
  })
  const F: Frame[] = [snap('start', [], [], [], N)]
  // 나누기 : 모든 칸이 한 줄 아래로, 자리는 그대로
  for (let r = 1; r <= Rows; r++) {
    Place = Place.map(([row, s]) => [row + 1, s])
    F.push(snap('split', Arr.map((_, id) => id), [], [], N >> r))
  }
  // 합치기 : 줄 Rows 에서 줄 0 까지, 줄마다 왼쪽 쌍부터
  for (let row = Rows; row >= 1; row--) {
    const G = N >> row
    for (let start = 0; start < N; start += 2 * G) {
      const Ids = Arr.map((_, id) => id)
        .filter((id) => Place[id][0] === row && Place[id][1] >= start && Place[id][1] < start + 2 * G)
        .sort((a, b) => Place[a][1] - Place[b][1])
      const Left = Ids.slice(0, G)
      const Right = Ids.slice(G)
      // 값이 같으면 왼쪽이 먼저 (정렬은 안정적)
      const Order = [...Ids].sort((a, b) => Arr[a] - Arr[b] || Place[a][1] - Place[b][1])
      const Lv = Left.map((id) => Arr[id])
      const Rv = Right.map((id) => Arr[id])
      Order.forEach((id, rank) => {
        Place[id] = [row - 1, start + rank]
        Merged[id] = true
      })
      F.push(snap('merge', Ids, Lv, Rv, 2 * G))
    }
  }
  F.push(snap('end', [], [], [], N))
  return F
}

const join = (V: number[]) => V.join(', ')

export function caption(F: Frame, k: number): string {
  if (F.phase === 'start') return `${F.Place.length}칸 배열을 정렬합니다. 먼저 한 칸이 될 때까지 반으로 나눕니다.`
  if (F.phase === 'split') return F.size === 1 ? '한 칸씩 나눕니다. 한 칸짜리는 이미 정렬되어 있습니다.' : `${F.size}칸씩 나눕니다.`
  if (F.phase === 'merge') {
    const L = F.Left.at(-1)!
    const R = F.Right.at(-1)!
    const Out = [...F.Left, ...F.Right].sort((a, b) => a - b)
    return `왼쪽 ${join(F.Left)}${wa(L)} 오른쪽 ${join(F.Right)}${eul(R)} 앞에서부터 비교하며 합칩니다 : ${join(Out)}`
  }
  const Row = F.Place.map(([, s], id) => [s, F.Values[id]]).sort((a, b) => a[0] - b[0]).map(([, v]) => v)
  return `정렬이 끝났습니다 : ${join(Row)}`
}
