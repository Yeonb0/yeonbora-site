// 디스크 한 번의 I/O : 탐색 → 회전 대기 → 전송 (책 그림 40.3 의 세 트랙 디스크)
// 트랙마다 섹터 12개. 0 ~ 11 이 바깥, 12 ~ 23 이 가운데, 24 ~ 35 가 안쪽 트랙이다.

export const PerTrack = 12
export const Tracks = 3

export type Phase = 'start' | 'seek' | 'rotation' | 'transfer'

export interface Plan {
  // 한 칸 = 섹터 하나가 헤드 밑을 지나는 시간
  seek: number
  wait: number
  transfer: number
  total: number
  // 장면 t 마다 : 단계 · 지나간 칸 수 · 헤드가 있는 트랙 (탐색 중에는 소수)
  frames: { t: number; phase: Phase; arm: number }[]
}

export const trackOf = (sector: number) => Math.floor(sector / PerTrack)
export const indexOf = (sector: number) => ((sector % PerTrack) + PerTrack) % PerTrack

// t 칸 뒤 헤드 밑 섹터 (트랙 안 번호). 처음엔 시작 섹터가 헤드 밑에 있다
export const underHead = (startSector: number, t: number) => (indexOf(startSector) + t) % PerTrack

export function plan(startSector: number, target: number, perTrack = 1, settle = 1): Plan {
  const From = trackOf(startSector)
  const To = trackOf(target)
  const Delta = Math.abs(To - From)
  // 같은 트랙이면 탐색이 없다. 아니면 트랙당 시간 + 안정화 시간
  const Seek = Delta === 0 ? 0 : Delta * perTrack + settle
  const Wait = (indexOf(target) - underHead(startSector, Seek) + PerTrack) % PerTrack
  const Total = Seek + Wait + 1
  const Frames: Plan['frames'] = [{ t: 0, phase: 'start', arm: From }]
  for (let t = 1; t <= Total; t++) {
    if (t <= Seek) Frames.push({ t, phase: 'seek', arm: From + ((To - From) * t) / Seek })
    else if (t <= Seek + Wait) Frames.push({ t, phase: 'rotation', arm: To })
    else Frames.push({ t, phase: 'transfer', arm: To })
  }
  return { seek: Seek, wait: Wait, transfer: 1, total: Total, frames: Frames }
}
