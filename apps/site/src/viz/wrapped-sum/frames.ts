// wrapped sum 한 값의 장면 : 값 → 넘친 bit 구분 → 되돌려 더하기 (넘치면 또) → 1's complement
import { complement, wrapRounds } from '../checksum/checksum'

export type WrapFrame =
  | { kind: 'value'; result: number }
  | { kind: 'split'; result: number }
  | { kind: 'wrap'; round: number; result: number }
  | { kind: 'done'; result: number }
  | { kind: 'complement'; result: number; complement: number }

export function wrapFrames(value: number, bits: number, withComplement: boolean): WrapFrame[] {
  const { Rounds, result } = wrapRounds(value, bits)
  const F: WrapFrame[] = [{ kind: 'value', result: value }]
  if (Rounds.length === 0) {
    F.push({ kind: 'done', result })
  } else {
    F.push({ kind: 'split', result })
    Rounds.forEach((r, i) => F.push({ kind: 'wrap', round: i, result: r.to }))
    if (!withComplement) F.push({ kind: 'done', result })
  }
  if (withComplement) F.push({ kind: 'complement', result, complement: complement(result, bits) })
  return F
}
