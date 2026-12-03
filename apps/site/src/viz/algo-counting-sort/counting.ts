// 계수 정렬 단계 : 시작 → 세기 (앞에서부터) → 누적합 → 놓기 (뒤에서부터) → 끝
import { eul, ro } from '../josa'

export const Start = [2, 5, 3, 0, 2, 3, 0, 3]
export const MaxValue = 5

export interface Frame {
  phase: 'start' | 'count' | 'prefix' | 'place' | 'end'
  // 이번 단계에 본 입력 칸 (없으면 -1)
  i: number
  // 이 단계 뒤의 C
  Count: number[]
  Out: (number | null)[]
  // place 단계의 출력 자리 (없으면 -1)
  to: number
}

export function frames(Arr: number[], max: number): Frame[] {
  const Count = Array<number>(max + 1).fill(0)
  const Out = Array<number | null>(Arr.length).fill(null)
  const snap = (phase: Frame['phase'], i: number, to: number): Frame => ({ phase, i, Count: [...Count], Out: [...Out], to })
  const F: Frame[] = [snap('start', -1, -1)]
  for (let i = 0; i < Arr.length; i++) {
    Count[Arr[i]]++
    F.push(snap('count', i, -1))
  }
  for (let v = 1; v <= max; v++) Count[v] += Count[v - 1]
  F.push(snap('prefix', -1, -1))
  for (let i = Arr.length - 1; i >= 0; i--) {
    const v = Arr[i]
    Count[v]--
    const to = Count[v]
    Out[to] = v
    F.push(snap('place', i, to))
  }
  F.push(snap('end', -1, -1))
  return F
}

export function caption(F: Frame, _k: number, Arr: number[]): string {
  if (F.phase === 'start') return `값이 0 ~ ${F.Count.length - 1}인 배열을 정렬합니다. 먼저 값마다 몇 번 나오는지 C에 셉니다.`
  if (F.phase === 'prefix') return 'C를 누적합으로 바꿉니다. 이제 뒤에서부터 C[v] - 1 자리에 놓습니다.'
  if (F.phase === 'end') return '정렬이 끝났습니다. 같은 값은 원래 순서대로 놓였습니다.'
  const v = Arr[F.i]
  if (F.phase === 'count') return `${F.i}번 칸 값 ${v}${eul(v)} 세어 C[${v}]${eul(v)} ${F.Count[v]}${ro(F.Count[v])} 늘립니다.`
  return `${F.i}번 칸 값 ${v}${eul(v)} 출력 ${F.to}번 자리에 놓고 C[${v}]${eul(v)} ${F.Count[v]}${ro(F.Count[v])} 줄입니다.`
}
