// 버블 정렬 단계 : 시작 → 이웃한 두 칸을 비교할 때마다 한 단계 → 끝
import { eul, ga, wa } from '../josa'

export const Start = [5, 2, 6, 1, 4, 3]

export interface Frame {
  // 이 단계의 비교 · 교환 뒤 배열
  Order: number[]
  // 비교한 왼쪽 칸 (시작 · 끝 단계는 -1)
  j: number
  // 비교한 두 값 (교환 전 순서)
  before: [number, number] | null
  swapped: boolean
  // 이 칸 이상은 확정
  sortedFrom: number
  end: boolean
}

export function frames(Arr: number[]): Frame[] {
  const A = [...Arr]
  const n = A.length
  const F: Frame[] = [{ Order: [...A], j: -1, before: null, swapped: false, sortedFrom: n, end: false }]
  for (let pass = 0; pass < n - 1; pass++) {
    let any = false
    for (let j = 0; j < n - 1 - pass; j++) {
      const before: [number, number] = [A[j], A[j + 1]]
      const swapped = A[j] > A[j + 1]
      if (swapped) {
        ;[A[j], A[j + 1]] = [A[j + 1], A[j]]
        any = true
      }
      // 이 바퀴의 마지막 비교에서 끝 칸이 확정된다
      const sortedFrom = j === n - 2 - pass ? n - 1 - pass : n - pass
      F.push({ Order: [...A], j, before, swapped, sortedFrom, end: false })
    }
    if (!any) break
  }
  F.push({ Order: [...A], j: -1, before: null, swapped: false, sortedFrom: 0, end: true })
  return F
}

export function caption(F: Frame, k: number): string {
  if (k === 0) {
    const Last = F.Order[F.Order.length - 1]
    return `${F.Order.join(', ')}${eul(Last)} 정렬합니다. 이웃한 두 칸을 비교해 큰 값을 뒤로 보냅니다.`
  }
  if (F.end || !F.before) return '한 바퀴 동안 바꾼 것이 없어 정렬이 끝났습니다.'
  const [a, b] = F.before
  const Head = `${a}${wa(a)} ${b}${eul(b)} 비교합니다.`
  const Body = F.swapped ? ` ${a}${ga(a)} 더 크니 자리를 바꿉니다.` : ' 순서가 맞아 그대로 둡니다.'
  // 이 바퀴의 마지막 비교이면 끝 칸이 제자리에 놓인다
  const Placed = F.j + 1 === F.sortedFrom ? F.Order[F.sortedFrom] : null
  return Head + Body + (Placed === null ? '' : ` ${Placed}${ga(Placed)} 제자리에 놓였습니다.`)
}
