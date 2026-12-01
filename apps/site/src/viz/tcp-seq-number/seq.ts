// TCP sequence number : segment 의 첫 byte 번호. seq + length 가 다음 segment 의 첫 byte 번호여야 하고, 어긋나면 그 사이 byte 가 빠진 것
// (노트 "TCP Sequence Number" 의 "segment number + length → 빠진 byte 파악")

export interface SeqInput {
  // 첫 byte 번호 (노트 : 0 ~ 2^32 - 1 중 random)
  start: number
  // segment 수 · 길이 (byte)
  count: number
  length: number
  // 사라지는 segment 번호 (1 ~ count - 1, 그 밖은 없음)
  missing: number
}

export interface Arrival {
  // 보낸 순서 (1 부터)
  n: number
  seq: number
  len: number
  // seq + len : 다음 segment 가 시작해야 하는 번호
  end: number
}

export interface SeqScene {
  // 이 장면에 도착한 segment (첫 장면은 없음)
  seg?: Arrival
  // 이 segment 가 시작해야 했던 번호 (앞 segment 의 seq + length, 처음은 start)
  expected?: number
  // 빠진 byte 번호 범위 (양 끝 포함)
  gap?: { from: number; to: number }
}

// 마지막 segment 가 사라지면 뒤따르는 segment 가 없어 빈 곳을 seq 로 알 수 없다 : 그런 값은 없음으로 본다
const lostN = (I: SeqInput) => (I.missing >= 1 && I.missing < I.count ? I.missing : 0)

export function arrivals(I: SeqInput): Arrival[] {
  const Lost = lostN(I)
  const All: Arrival[] = Array.from({ length: I.count }, (_, i) => ({ n: i + 1, seq: I.start + i * I.length, len: I.length, end: I.start + (i + 1) * I.length }))
  return All.filter((a) => a.n !== Lost)
}

export function buildScenes(I: SeqInput): SeqScene[] {
  const Out: SeqScene[] = [{}]
  let Expected = I.start
  for (const a of arrivals(I)) {
    const Scene: SeqScene = { seg: a, expected: Expected }
    if (a.seq > Expected) Scene.gap = { from: Expected, to: a.seq - 1 }
    Out.push(Scene)
    Expected = a.end
  }
  return Out
}
