// CDMA : bit 부호화 (0 → -1, 1 → +1, 전송 X → 0) · code 를 곱해 channel 에 합산 · 각 code 를 곱해 N 으로 나눠 복원
import { dot } from '../walsh-table/walsh'

// 0 · 1 · 전송 X (null)
export type Bit = 0 | 1 | null

export const encodeBit = (b: Bit): -1 | 0 | 1 => (b === null ? 0 : b === 1 ? 1 : -1)

// d × c : station 하나가 channel 에 내보내는 값 (+ 0 은 -0 을 0 으로)
export const spread = (b: Bit, code: number[]): number[] => code.map((c) => encodeBit(b) * c + 0)

// common channel : 모든 station 의 d × c 를 더한 값
export function channel(Bits: Bit[], Codes: number[][]): number[] {
  const Sum = Array.from({ length: Codes[0].length }, () => 0)
  Bits.forEach((b, i) => spread(b, Codes[i]).forEach((v, j) => (Sum[j] += v)))
  return Sum
}

// 수신 : channel 에 code 를 곱해 합친 값 (내적)
export const inner = (Ch: number[], code: number[]): number => dot(Ch, code)

// 복원 : 내적을 code 길이 (인원 수) 로 나눈다
export const recover = (Ch: number[], code: number[]): number => inner(Ch, code) / code.length

export const toBit = (v: number): Bit => (v > 0 ? 1 : v < 0 ? 0 : null)

// 화면에서 station 을 누를 때 : 0 → 1 → 전송 X → 0
export const nextBit = (b: Bit): Bit => (b === 0 ? 1 : b === 1 ? null : 0)
