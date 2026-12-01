// 디스크 스케줄링 : 헤드가 어느 순서로 요청을 처리하는지 (SSTF · SCAN · C-SCAN)
// 트랙은 0 ~ Max. SCAN 은 디스크 끝까지 가서 방향을 바꾸고, C-SCAN 은 끝에 닿으면 반대편 끝으로 돌아간다 (복귀 거리는 세지 않음)

export type Policy = 'sstf' | 'scan' | 'cscan'

export interface Step {
  // 이 장면에서 헤드의 위치 · 처리한 요청 (끝까지 가거나 되돌아가는 이동은 null)
  pos: number
  served: number | null
  // 새로 도착한 요청 (있으면)
  arrived?: number
  // 복귀 (C-SCAN) : 거리를 세지 않는 점프
  jump?: boolean
}

export interface Result {
  steps: Step[]
  // 헤드가 실제로 움직인 거리
  total: number
  // 처리한 요청 순서
  order: number[]
}

export interface Options {
  max: number
  // 처음 방향 (SCAN · C-SCAN) : 1 은 큰 트랙 쪽
  dir?: 1 | -1
  // 처리가 끝날 때마다 헤드 바로 뒤에 새 요청이 도착하는 횟수 (기아 현상 보기)
  arrivals?: number
}

export function parseRequests(text: string, max: number): number[] {
  const Out: number[] = []
  for (const t of text.split(/[\s,]+/)) {
    if (!t) continue
    const N = Number(t)
    if (Number.isInteger(N) && N >= 0 && N <= max) Out.push(N)
  }
  return Out
}

export function schedule(start: number, requests: number[], policy: Policy, o: Options): Result {
  const Max = o.max
  const Steps: Step[] = [{ pos: start, served: null }]
  const Order: number[] = []
  let Queue = [...requests]
  let Head = start
  let Dir: 1 | -1 = o.dir ?? 1
  let Left = o.arrivals ?? 0
  let Total = 0

  const move = (to: number, served: number | null, extra: Partial<Step> = {}) => {
    Total += Math.abs(to - Head)
    Head = to
    Steps.push({ pos: to, served, ...extra })
  }
  // 한 요청을 처리한 뒤 새 요청이 도착하면 큐에 넣고 알린다
  const serve = (r: number) => {
    Queue.splice(Queue.indexOf(r), 1)
    Order.push(r)
    const Last = Steps[Steps.length - 1]
    if (Left > 0) {
      // 진행 방향의 뒤쪽 (이미 지나간 쪽) 2 트랙 옆에 도착
      const Arr = Math.min(Math.max(Head - Dir * 2, 0), Max)
      Queue.push(Arr)
      Left--
      Last.arrived = Arr
    }
  }

  while (Queue.length > 0) {
    if (policy === 'sstf') {
      // 가장 가까운 트랙 (같으면 앞에 들어온 것)
      const R = Queue.reduce((a, b) => (Math.abs(b - Head) < Math.abs(a - Head) ? b : a))
      if (R !== Head) Dir = R > Head ? 1 : -1
      move(R, R)
      serve(R)
    } else {
      const Ahead = Queue.filter((r) => (Dir === 1 ? r >= Head : r <= Head))
      if (Ahead.length > 0) {
        // 진행 방향에서 가장 가까운 요청
        const R = Ahead.reduce((a, b) => (Math.abs(b - Head) < Math.abs(a - Head) ? b : a))
        move(R, R)
        serve(R)
      } else {
        const End = Dir === 1 ? Max : 0
        if (Head !== End) move(End, null)
        if (policy === 'scan') {
          Dir = (Dir === 1 ? -1 : 1) as 1 | -1
        } else {
          // C-SCAN : 반대편 끝으로 돌아가서 같은 방향으로 다시 훑는다 (복귀 거리는 세지 않음)
          const Back = Dir === 1 ? 0 : Max
          Steps.push({ pos: Back, served: null, jump: true })
          Head = Back
        }
      }
    }
  }
  return { steps: Steps, total: Total, order: Order }
}
