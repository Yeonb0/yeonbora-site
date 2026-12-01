// Reservation : data 슬롯 앞의 reservation 슬롯에서 보낼 station 이 1 을 표시하고, 1 인 station 에 data 시간을 준다
// 보낼 station 이 없으면 다시 reservation 슬롯으로 돌아온다

export const Stations = 5

export type ResKind = 'start' | 'mark' | 'skip' | 'data' | 'back'

export interface ResScene {
  kind: ResKind
  // 지금 보는 station (0 부터, 없으면 -1)
  cur: number
  // 지금까지 1 을 표시한 station
  marks: number[]
  // data 슬롯을 받은 station (받은 순서)
  assigned: number[]
}

export function reservationScenes(Bits: boolean[]): ResScene[] {
  const Out: ResScene[] = []
  const Marks: number[] = []
  const push = (kind: ResKind, cur: number, assigned: number[] = [], marks: number[] = Marks) => Out.push({ kind, cur, marks: [...marks], assigned: [...assigned] })
  push('start', -1)
  for (let i = 0; i < Stations; i++) {
    if (Bits[i]) {
      Marks.push(i)
      push('mark', i)
    } else {
      push('skip', i)
    }
  }
  const Given: number[] = []
  for (const s of Marks) {
    Given.push(s)
    push('data', s, Given)
  }
  push('back', -1, [], [])
  return Out
}
