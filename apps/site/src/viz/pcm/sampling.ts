// PCM 과 Nyquist 가 같이 쓰는 sampling · quantizing 계산 (순수 함수)

// PCM 에 쓰는 아날로그 신호 : t 는 0 ~ 1, 값은 -1 ~ 1 안
export function analog(t: number): number {
  return 0.62 * Math.sin(2 * Math.PI * t + 0.4) + 0.3 * Math.sin(2 * Math.PI * 2.2 * t + 1)
}

// level 수 L 에 필요한 bit 수 : n_b = log2 L
export const bitsFor = (L: number): number => Math.round(Math.log2(L))

// level 번호 → 고정 폭 bit pattern
export const toCode = (level: number, L: number): string => level.toString(2).padStart(bitsFor(L), '0')

// bit rate = sampling rate x n_b
export const bitRate = (fs: number, L: number): number => fs * bitsFor(L)

export interface Quantized {
  level: number
  // 그 level 의 가운데 값 (X.5)
  value: number
  // 양자화 값 - 원래 값
  error: number
}

// v 는 정규화한 값 (0 ~ L, level 하나의 폭이 1)
export function quantize(v: number, L: number): Quantized {
  const Level = Math.min(L - 1, Math.max(0, Math.floor(v)))
  const Value = Level + 0.5
  return { level: Level, value: Value, error: Value - v }
}

export interface PcmSample extends Quantized {
  t: number
  // 정규화한 PAM 값 (0 ~ L)
  pam: number
  code: string
}

// 한 구간 (0 ~ 1) 을 count 개로 sampling 해 L 개 level 로 양자화한다
export function pcmSamples(L: number, count: number): PcmSample[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count
    const pam = ((analog(t) + 1) / 2) * L
    const Q = quantize(pam, L)
    return { t, pam, ...Q, code: toCode(Q.level, L) }
  })
}

// ---- Nyquist : 신호 주파수 f = 1, 시간은 주기 단위 ----
const Phase = 0.8

// sampling 해도 남는 (복구되는) 주파수 : fs 가 2f 이상이면 f, 아니면 아래로 접힌 값 (부호는 위상 방향)
export function aliasFreq(f: number, fs: number): number {
  if (!(fs > 0) || fs >= 2 * f) return f
  return f - Math.round(f / fs) * fs
}

// ratio = fs / f, cycles 주기 동안 읽은 점
export function nyquistSamples(ratio: number, cycles: number): { t: number; v: number }[] {
  const N = Math.floor(cycles * ratio + 1e-9) + 1
  return Array.from({ length: N }, (_, n) => {
    const t = n / ratio
    return { t, v: Math.sin(2 * Math.PI * t + Phase) }
  })
}

export const original = (t: number): number => Math.sin(2 * Math.PI * t + Phase)

// 읽은 점으로 복원한 파형 : 접힌 주파수의 sine 이 모든 점을 지난다
export function reconstruction(ratio: number): (t: number) => number {
  const Fa = aliasFreq(1, ratio)
  return (t) => Math.sin(2 * Math.PI * Fa * t + Phase)
}
