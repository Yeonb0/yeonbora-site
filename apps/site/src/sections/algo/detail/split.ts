// 시각화 | 풀이 기록 사이 분할선 : 풀이 기록 칸 너비 (px) 계산과 기억 (localStorage)
export const SplitMin = 260
export const SplitMax = 640
export const SplitDefault = 380
// 화살표 키 한 번에 움직이는 너비
export const SplitStep = 24
const Key = 'algo-split'

export const clampSplit = (w: number): number => Math.min(SplitMax, Math.max(SplitMin, Math.round(w)))

// 저장소에 닿기만 해도 던지는 환경 (차단된 쿠키 등) 이면 없는 것으로 본다
const defaultStore = (): Storage | undefined => {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

// 저장소가 막혔거나 값이 이상하면 기본값
export const readSplit = (store: Pick<Storage, 'getItem'> | undefined = defaultStore()): number => {
  try {
    const raw = store?.getItem(Key)
    const n = raw === null || raw === undefined || raw.trim() === '' ? NaN : Number(raw)
    return Number.isFinite(n) ? clampSplit(n) : SplitDefault
  } catch {
    return SplitDefault
  }
}

// 저장이 막혀도 화면은 그대로 쓴다
export const writeSplit = (w: number, store: Pick<Storage, 'setItem'> | undefined = defaultStore()): void => {
  try {
    store?.setItem(Key, String(clampSplit(w)))
  } catch {
    // 무시
  }
}
