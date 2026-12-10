// 이분 탐색 단계 : 시작 → (가운데 비교 → lo / hi 이동)* → 찾음 (비교와 한 단계) 또는 없음
// 비교 (원인) 와 범위 줄이기 (결과) 는 다른 단계, 한 단계에 주인공 하나 (문법 2.4)
import type { StateKey } from '../algoTheme'
import type { FrameText } from '../grammar/frame'
import { eun, ga } from '../josa'

export interface Frame extends FrameText {
  lo: number
  hi: number
  // 이번 단계에 비교하는 칸 (없으면 -1)
  mid: number
  // 지금까지 비교 횟수
  cmp: number
  // 이번 단계의 주인공 : 가운데 칸 · lo 칩 · hi 칩
  lead: 'cell' | 'lo' | 'hi' | null
  end: 'found' | 'none' | null
}

// lo == hi 이면 한 칸
const span = (a: number, b: number) => (a === b ? `${a}번 칸` : `${a} ~ ${b}번 칸`)

export const worstCmp = (n: number) => Math.ceil(Math.log2(n + 1))

export function frames(Arr: number[], target: number): Frame[] {
  const N = Arr.length
  const Worst = worstCmp(N)
  const hud = (cmp: number, left: number): FrameText['hud'] => [
    ['찾는 값', target],
    ['비교 횟수', cmp],
    ['남은 후보', `${left}칸`],
    ['최악 비교', Worst],
  ]
  let lo = 0
  let hi = N - 1
  let cmp = 0
  const F: Frame[] = [
    {
      lo, hi, mid: -1, cmp, lead: null, end: null,
      name: '시작',
      title: `${target} 찾기`,
      body: `배열은 정렬돼 있다. 처음에는 ${N}칸 모두 후보다.`,
      changes: ['lo : 0', `hi : ${N - 1}`, `후보 범위 : 0 ~ ${N - 1} (${N}칸)`],
      hud: hud(cmp, N),
    },
  ]
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const V = Arr[mid]
    cmp++
    const Formula = `mid : (${lo} + ${hi}) / 2 = ${mid}`
    if (V === target) {
      F.push({
        lo, hi, mid, cmp, lead: 'cell', end: 'found',
        name: '찾음',
        title: `${mid}번 칸에서 찾음`,
        body: `비교 ${cmp}번. ${N}칸이면 최악이어도 ${Worst}번이다.`,
        changes: [Formula, `${V} = ${target}`],
        hud: hud(cmp, 1),
      })
      return F
    }
    const Right = V < target
    F.push({
      lo, hi, mid, cmp, lead: 'cell', end: null,
      name: `mid ${mid} 확인`,
      title: `${mid}번 칸 ${V} 확인`,
      body: `${V} ${Right ? '<' : '>'} ${target} 이므로 ${Right ? span(lo, mid) : span(mid, hi)}에는 ${target}${ga(target)} 없다.`,
      changes: [Formula, `${V} ${Right ? '<' : '>'} ${target}`],
      hud: hud(cmp, hi - lo + 1),
    })
    if (Right) lo = mid + 1
    else hi = mid - 1
    const Left = Math.max(0, hi - lo + 1)
    F.push({
      lo, hi, mid: -1, cmp, lead: Right ? 'lo' : 'hi', end: null,
      name: Right ? 'lo 이동' : 'hi 이동',
      title: Right ? `lo = ${lo}` : `hi = ${hi}`,
      body: Left ? `${span(lo, hi)}이 남았다.` : 'lo 가 hi 보다 커졌다.',
      changes: [Right ? `lo : ${lo}` : `hi : ${hi}`, Left ? `후보 범위 : ${lo} ~ ${hi} (${Left}칸)` : '후보 범위 : 없음'],
      hud: hud(cmp, Left),
    })
  }
  const Where = hi < 0 ? '맨 앞에' : lo > N - 1 ? '맨 뒤에' : `${hi}번 칸과 ${lo}번 칸 사이에`
  F.push({
    lo, hi, mid: -1, cmp, lead: null, end: 'none',
    name: '없음',
    title: `${target} 없음`,
    body: `후보가 없다. ${target}${eun(target)} ${Where} 들어갈 값이다.`,
    changes: ['후보 범위 : 없음', `총 비교 : ${cmp}번`],
    hud: hud(cmp, 0),
  })
  return F
}

export function cellState(f: Frame, i: number): StateKey {
  if (f.end === 'found') return i === f.mid ? 'found' : 'gone'
  if (f.end === 'none') return 'gone'
  if (i === f.mid) return 'lead'
  return i >= f.lo && i <= f.hi ? 'cand' : 'gone'
}

// 숨은 mid 는 가장 가까운 이전 비교 칸에 머물고 (없으면 다음 비교 칸) opacity 만 바뀐다
export function midCol(Fs: Frame[], k: number): number {
  for (let i = k; i >= 0; i--) if (Fs[i].mid >= 0) return Fs[i].mid
  for (let i = k + 1; i < Fs.length; i++) if (Fs[i].mid >= 0) return Fs[i].mid
  return 0
}
