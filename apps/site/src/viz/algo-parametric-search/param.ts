// 매개 변수 탐색 : 길이 하나를 정해 "가능한가" 를 판정하고, 단조성으로 한쪽을 통째로 칠해 경계로 좁힌다
import { eul, ro } from '../josa'

export interface Frame {
  // 판정 뒤에 남는 범위 (이분 탐색과 달리 판정 전이 아니다)
  lo: number
  hi: number
  // 이번 단계에 판정하는 길이 (시작 · 끝 단계는 -1)
  mid: number
  pieces: number
  ok: boolean | null
  // 길이 1 ~ max 의 판정 (1 가능 · -1 불가능 · 0 아직)
  Known: (1 | 0 | -1)[]
  best: number
  end: boolean
}

export const countPieces = (Logs: number[], len: number): number => Logs.reduce((s, L) => s + Math.floor(L / len), 0)

export function frames(Logs: number[], need: number, max: number): Frame[] {
  let lo = 1
  let hi = max
  let best = 0
  let Known: (1 | 0 | -1)[] = Array.from({ length: max }, () => 0)
  const F: Frame[] = [{ lo, hi, mid: -1, pieces: 0, ok: null, Known, best, end: false }]
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const pieces = countPieces(Logs, mid)
    const ok = pieces >= need
    // 참이면 mid 이하 전부 가능, 거짓이면 mid 이상 전부 불가능
    Known = Known.map((v, i) => (ok ? (i + 1 <= mid ? 1 : v) : i + 1 >= mid ? -1 : v))
    if (ok) {
      best = mid
      lo = mid + 1
    } else hi = mid - 1
    F.push({ lo, hi, mid, pieces, ok, Known, best, end: false })
  }
  F.push({ lo, hi, mid: -1, pieces: 0, ok: null, Known, best, end: true })
  return F
}

const range = (lo: number, hi: number) => (lo > hi ? '남은 후보가 없습니다.' : lo === hi ? `${lo}${ro(lo)} 좁힙니다.` : `${lo} ~ ${hi}${ro(hi)} 좁힙니다.`)

export function caption(F: Frame, k: number, Logs: number[], need: number): string {
  if (k === 0) return `통나무 ${Logs.join(', ')}${eul(Logs[Logs.length - 1])} 같은 길이로 잘라 ${need}조각 이상 얻는 가장 긴 길이를 찾습니다. 범위는 ${F.lo} ~ ${F.hi}입니다.`
  if (F.end) return `범위가 비었습니다. ${need}조각 이상 얻는 가장 긴 길이는 ${F.best}입니다.`
  const Head = `길이 ${F.mid}${ro(F.mid)} 자르면 ${F.pieces}조각입니다.`
  return F.ok
    ? `${Head} ${need}조각 이상이니 ${F.mid} 이하는 모두 됩니다. ${range(F.lo, F.hi)}`
    : `${Head} ${need}조각보다 적으니 ${F.mid} 이상은 모두 안 됩니다. ${range(F.lo, F.hi)}`
}
