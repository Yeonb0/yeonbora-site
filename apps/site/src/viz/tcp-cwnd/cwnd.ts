// TCP 혼잡 제어 : RTT 마다 CWND 를 한 번씩 갱신한다 (단위 MSS)
// 규칙은 노트 Slow Start · Congestion Avoidance · Fast Recovery 그대로
//  - slow start : RTT 마다 2배, SSThresh 에 닿으면 멈춘다 → 그 뒤 congestion avoidance
//  - congestion avoidance : RTT 마다 + 1 MSS (ACK 마다 MSS * MSS / CWND 가 쌓인 값)
//  - 3 dup ACK (fast recovery) : SSThresh = CWND / 2 를 먼저 정하고 CWND = SSThresh, slow start 는 건너뛴다
//  - timeout : SSThresh = 그때 CWND / 2, CWND = 1 → slow start 부터 다시

export type Phase = 'ss' | 'ca' | 'fr' | 'to'
export const Phases: Phase[] = ['ss', 'ca', 'fr', 'to']

export interface CwndInput {
  // SSThresh 처음 값 (MSS)
  ssthresh: number
  // 몇 RTT 까지 보여 줄지 (점은 rtts + 1 개)
  rtts: number
  // 이 RTT 끝에 3 dup ACK 가 난다 (없으면 -1)
  dupAckAt: number
  // 이 RTT 끝에 timeout 이 난다 (없으면 -1)
  timeoutAt: number
}

export interface CwndPoint {
  // RTT 번호
  t: number
  cwnd: number
  // 이 시점에 쓰이는 SSThresh
  ssthresh: number
  // 이 점으로 들어오는 구간의 단계 (첫 점은 slow start)
  phase: Phase
  // 이 점으로 떨어진 원인 (fast recovery · timeout 일 때)
  cause?: 'dup' | 'timeout'
  // 떨어지기 전 CWND (cause 가 있을 때)
  from?: number
}

const half = (c: number) => Math.max(1, Math.floor(c / 2))

export function simulate({ ssthresh, rtts, dupAckAt, timeoutAt }: CwndInput): CwndPoint[] {
  let Cwnd = 1
  let Thresh = Math.max(1, Math.round(ssthresh))
  const Out: CwndPoint[] = [{ t: 0, cwnd: Cwnd, ssthresh: Thresh, phase: 'ss' }]
  for (let t = 1; t <= rtts; t++) {
    const End = t - 1
    if (End === timeoutAt) {
      // timeout : 대부분의 packet 이 실패한 상황, 처음부터 다시
      const From = Cwnd
      Thresh = half(Cwnd)
      Cwnd = 1
      Out.push({ t, cwnd: Cwnd, ssthresh: Thresh, phase: 'to', cause: 'timeout', from: From })
    } else if (End === dupAckAt) {
      // 3 dup ACK : SSThresh 를 먼저 정하고 CWND 를 맞춘다, slow start 건너뜀
      const From = Cwnd
      Thresh = half(Cwnd)
      Cwnd = Thresh
      Out.push({ t, cwnd: Cwnd, ssthresh: Thresh, phase: 'fr', cause: 'dup', from: From })
    } else if (Cwnd < Thresh) {
      Cwnd = Math.min(Cwnd * 2, Thresh)
      Out.push({ t, cwnd: Cwnd, ssthresh: Thresh, phase: 'ss' })
    } else {
      Cwnd += 1
      Out.push({ t, cwnd: Cwnd, ssthresh: Thresh, phase: 'ca' })
    }
  }
  return Out
}

export interface PhaseRun {
  phase: Phase
  // 구간 시작 · 끝 RTT
  from: number
  to: number
}

// 이어지는 같은 단계의 구간을 묶는다 (점 i - 1 → i 구간의 단계는 점 i 의 phase)
export function phaseRuns(P: CwndPoint[]): PhaseRun[] {
  const Runs: PhaseRun[] = []
  for (let i = 1; i < P.length; i++) {
    const Last = Runs[Runs.length - 1]
    if (Last && Last.phase === P[i].phase) Last.to = i
    else Runs.push({ phase: P[i].phase, from: i - 1, to: i })
  }
  return Runs
}

// y 눈금 간격
export function niceStep(max: number): number {
  if (max <= 10) return 2
  if (max <= 16) return 4
  if (max <= 20) return 5
  return 10
}
