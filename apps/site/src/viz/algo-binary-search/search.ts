// 이분 탐색 단계 : 시작 → 가운데 칸을 비교할 때마다 한 단계 → 찾음 또는 빈 범위로 끝
import { eul, eun } from '../josa'

export interface Frame {
  lo: number
  hi: number
  // 이번 단계에 비교하는 칸 (시작 · 빈 범위로 끝나는 단계는 -1)
  mid: number
  cmp: 'less' | 'greater' | 'equal' | null
  end: boolean
}

export function frames(Arr: number[], target: number): Frame[] {
  let lo = 0
  let hi = Arr.length - 1
  const F: Frame[] = [{ lo, hi, mid: -1, cmp: null, end: false }]
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (Arr[mid] === target) {
      F.push({ lo, hi, mid, cmp: 'equal', end: true })
      return F
    }
    const less = Arr[mid] < target
    F.push({ lo, hi, mid, cmp: less ? 'less' : 'greater', end: false })
    if (less) lo = mid + 1
    else hi = mid - 1
  }
  F.push({ lo, hi, mid: -1, cmp: null, end: true })
  return F
}

// lo == hi 이면 한 칸
const span = (lo: number, hi: number) => (lo === hi ? `${lo}번 칸` : `${lo} ~ ${hi}번 칸`)

export function caption(F: Frame, k: number, Arr: number[], target: number): string {
  if (k === 0) return `정렬된 배열에서 ${target}${eul(target)} 찾습니다. 범위는 ${span(F.lo, F.hi)}입니다.`
  if (F.cmp === 'equal') return `가운데 ${F.mid}번 칸에서 ${target}${eul(target)} 찾았습니다. ${k}번 비교했습니다.`
  if (F.cmp === null) return `범위가 비었습니다. ${target}${eun(target)} 배열에 없습니다.`
  const V = Arr[F.mid]
  const Head = `가운데 ${F.mid}번 칸 ${V}${eun(V)} ${target}보다`
  if (F.cmp === 'less') {
    return F.mid + 1 > F.hi ? `${Head} 작으니 남은 칸이 없습니다.` : `${Head} 작으니 오른쪽 ${span(F.mid + 1, F.hi)}만 남깁니다.`
  }
  return F.lo > F.mid - 1 ? `${Head} 크니 남은 칸이 없습니다.` : `${Head} 크니 왼쪽 ${span(F.lo, F.mid - 1)}만 남깁니다.`
}

// 포인터가 보일 때만 값이 의미 있다 (mid 는 -1 이면, lo · hi 는 lo > hi 이면 숨김)
const shown = (f: Frame, key: 'lo' | 'hi' | 'mid') => (key === 'mid' ? f.mid >= 0 : f.lo <= f.hi)

// 숨은 포인터는 가장 가까운 이전 단계의 칸에 머물게 하고 (없으면 처음 보이는 칸) 투명도만 바뀌게 한다
export function pointerCol(Fs: Frame[], k: number, key: 'lo' | 'hi' | 'mid'): number {
  for (let i = k; i >= 0; i--) if (shown(Fs[i], key)) return Fs[i][key]
  for (let i = k + 1; i < Fs.length; i++) if (shown(Fs[i], key)) return Fs[i][key]
  return 0
}
