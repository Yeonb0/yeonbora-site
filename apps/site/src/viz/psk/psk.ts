// BPSK · QPSK : 진폭 · 주파수는 고정, 위상만 bit 로 바꾼다
export type Mode = 'bpsk' | 'qpsk'

// 위상 (도) : 노트의 순서 그대로 bit 값 0, 1, (2, 3) 에 대응
export const Phases: Record<Mode, number[]> = {
  bpsk: [0, 180],
  qpsk: [45, 135, -45, -135],
}

export const bitsPer = (m: Mode): number => (m === 'bpsk' ? 1 : 2)

export interface Symbol {
  code: string
  phase: number
}

// bit 열을 symbol 로 묶는다 (모자라는 끝 bit 는 버림)
export function pskSymbols(m: Mode, bits: string): Symbol[] {
  const B = bitsPer(m)
  const Out: Symbol[] = []
  for (let i = 0; i + B <= bits.length; i += B) {
    const code = bits.slice(i, i + B)
    Out.push({ code, phase: Phases[m][parseInt(code, 2)] })
  }
  return Out
}

// u 는 반송파 주기 수
export const carrier = (phaseDeg: number, u: number): number => Math.cos(2 * Math.PI * u + (phaseDeg * Math.PI) / 180)

// constellation 위 점 (반지름 1, y 는 위가 +)
export function constellation(phaseDeg: number): { x: number; y: number } {
  const r = (phaseDeg * Math.PI) / 180
  return { x: Math.cos(r), y: Math.sin(r) }
}
