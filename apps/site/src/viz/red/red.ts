// RED (Random Early Detection) : 순간 queue 길이 대신 부드럽게 만든 평균 길이 Avglen 으로 drop 을 정한다
// Avglen = (1 - w) Avglen + w × SampleLen, Avglen 이 min 을 넘으면 drop 확률이 오르고 max 에서 모두 drop

// 노트 예시 SampleLen
export const DefaultSamples = [100, 200, 50, 250, 100]

// 처음 Avglen 은 첫 SampleLen
export function avgLens(Samples: number[], w: number): number[] {
  const Out: number[] = []
  Samples.forEach((s, i) => Out.push(i === 0 ? s : (1 - w) * Out[i - 1] + w * s))
  return Out
}

// min 까지 0, min ~ max 사이는 0 → 1 로 오르고, max 부터 모두 drop
export function dropProb(avg: number, min: number, max: number): number {
  if (avg <= min) return 0
  if (avg >= max) return 1
  return (avg - min) / (max - min)
}

// 소수 둘째 자리까지만 (부동소수 오차 정리)
export const fmt = (v: number) => String(Math.round(v * 100) / 100)

// text 문구 → SampleLen 들 (0 ~ 400, 2 ~ 8개), 읽을 수 없으면 노트 예시
export function parseSamples(v: unknown): number[] {
  const L = String(v ?? '')
    .split(/[\s,]+/)
    .filter((t) => t !== '')
    .map(Number)
    .filter((x) => Number.isFinite(x))
    .map((x) => Math.min(400, Math.max(0, Math.round(x))))
    .slice(0, 8)
  if (L.length === 0) return DefaultSamples
  return L.length === 1 ? [L[0], L[0]] : L
}

// 장면 i 의 계산식 : 노트 풀이 한 줄
export function redCaption(i: number, Samples: number[], Avgs: number[], w: number): string {
  if (i === 0) return `처음 Avglen = SampleLen = ${fmt(Samples[0])}`
  const Prev = Avgs[i - 1]
  return `(1 - ${w}) × ${fmt(Prev)} + ${w} × ${fmt(Samples[i])} = ${fmt((1 - w) * Prev)} + ${fmt(w * Samples[i])} = ${fmt(Avgs[i])}`
}

// 그 Avglen 에서 packet 이 어떻게 되는지
export function dropText(avg: number, min: number, max: number): string {
  if (avg <= min) return 'min 아래 : drop 없음'
  if (avg >= max) return 'max 이상 : 모든 packet drop'
  return `min ~ max 사이 : drop 확률 ${Math.round(dropProb(avg, min, max) * 100)}%`
}
