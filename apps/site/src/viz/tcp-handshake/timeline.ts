// client · server 두 줄 타임라인 : segment 가 오가는 순서와 장면 (3-way handshake · 연결 해제가 함께 쓴다)

export type Side = 'client' | 'server'
export type SegKind = 'ctrl' | 'data'

export interface Seg {
  from: Side
  label: string
  kind: SegKind
  // 원본 그림의 번호 (없으면 화살표 아래 줄을 그리지 않는다)
  seq?: number
  ack?: number
}

// 화살표 아래 작은 줄 : `seq 8000 · ack 8001`
export function segSub(s: Seg): string {
  const Parts: string[] = []
  if (s.seq !== undefined) Parts.push(`seq ${s.seq}`)
  if (s.ack !== undefined) Parts.push(`ack ${s.ack}`)
  return Parts.join(' · ')
}

export interface Scene {
  // 이 장면까지 나타난 segment 수 (앞에서부터 센다)
  upto: number
  // 장면 설명 (한 줄)
  text: string
  // 연결이 끝난 장면 (완료 · 종료 띠가 나온다)
  done?: boolean
}

// 가운데 구간 표시 (half-close 처럼 segment 번호 from ~ to 사이)
export interface Band {
  from: number
  to: number
  lines: string[]
}

export interface TimelineData {
  Segs: Seg[]
  Scenes: Scene[]
  Band?: Band
  clientLabel: string
  serverLabel: string
  doneText: string
}

// 장면 k 에서 새로 나타나는 segment 번호 범위 [from, to)
export function newRange(Scenes: Scene[], k: number): [number, number] {
  const Prev = k > 0 ? Scenes[k - 1].upto : 0
  return [Prev, Scenes[k].upto]
}

// 띠가 차 있는 정도 (0 ~ 1) : 띠 시작 segment 가 나온 뒤 끝 segment 까지 한 칸씩 자란다
export function bandFill(Band: Band | undefined, upto: number): number {
  if (!Band) return 0
  const Newest = upto - 1
  if (Newest < Band.from) return 0
  if (Band.to <= Band.from) return 1
  return Math.min(1, (Newest - Band.from) / (Band.to - Band.from))
}
