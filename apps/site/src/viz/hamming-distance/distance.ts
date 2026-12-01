// Hamming distance : 두 codeword 에서 다른 bit 의 수 = XOR 결과의 1 의 개수

const BitsRe = /^[01]+$/

function check(a: string, b: string) {
  if (!BitsRe.test(a) || !BitsRe.test(b)) throw new Error('0 / 1 이 아닌 문자')
  if (a.length !== b.length) throw new Error('길이가 다름')
}

export function xor(a: string, b: string): string {
  check(a, b)
  return a
    .split('')
    .map((c, i) => (c === b[i] ? '0' : '1'))
    .join('')
}

export const distance = (a: string, b: string): number => xor(a, b).split('1').length - 1

export interface Frame {
  kind: 'start' | 'scan' | 'done'
  // 지금 비교한 자리 (start 는 -1, done 은 길이)
  pos: number
  // 비교를 마친 자리까지의 XOR
  xor: string
  count: number
}

export function frames(a: string, b: string): Frame[] {
  const X = xor(a, b)
  const F: Frame[] = [{ kind: 'start', pos: -1, xor: '', count: 0 }]
  let count = 0
  for (let i = 0; i < X.length; i++) {
    count += X[i] === '1' ? 1 : 0
    F.push({ kind: 'scan', pos: i, xor: X.slice(0, i + 1), count })
  }
  F.push({ kind: 'done', pos: X.length, xor: X, count })
  return F
}
