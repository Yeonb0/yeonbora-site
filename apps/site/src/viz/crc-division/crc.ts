// CRC : modulo-2 (XOR) 긴 나눗셈. 맨 앞이 1 이면 divisor 를 XOR, 0 이면 0000 을 XOR

const BitsRe = /^[01]+$/

export interface DivStep {
  // 이번에 맞춘 자리 (맨 앞 bit 위치)
  offset: number
  // 몫의 bit
  q: 0 | 1
  // 이번에 XOR 한 값 (몫이 0 이면 0 만)
  divisor: string
  // XOR 뒤 전체 자리 (이미 처리한 앞자리는 0)
  after: string
}

function check(Dividend: string, Gen: string) {
  if (!BitsRe.test(Dividend) || !BitsRe.test(Gen)) throw new Error('0 / 1 이 아닌 문자')
  if (Gen.length < 2 || Gen[0] !== '1') throw new Error('generator 는 2 bit 이상, 맨 앞이 1')
  if (Dividend.length < Gen.length) throw new Error('나눠지는 수가 generator 보다 짧음')
}

export function xorAt(Reg: string, Div: string, at: number): string {
  const R = Reg.split('')
  for (let i = 0; i < Div.length; i++) R[at + i] = R[at + i] === Div[i] ? '0' : '1'
  return R.join('')
}

export function crcDivide(Dividend: string, Gen: string): { Steps: DivStep[]; quotient: string; remainder: string } {
  check(Dividend, Gen)
  const Steps: DivStep[] = []
  let Reg = Dividend
  const N = Dividend.length - (Gen.length - 1)
  for (let i = 0; i < N; i++) {
    const q = Reg[i] === '1' ? 1 : 0
    const Div = q ? Gen : '0'.repeat(Gen.length)
    Reg = xorAt(Reg, Div, i)
    Steps.push({ offset: i, q, divisor: Div, after: Reg })
  }
  return { Steps, quotient: Steps.map((s) => s.q).join(''), remainder: Reg.slice(N) }
}

// dataword 뒤에 0 을 붙여 나누고 remainder 를 붙여 codeword 를 만든다
export function crc(Data: string, Gen: string) {
  const dividend = Data + '0'.repeat(Math.max(Gen.length - 1, 0))
  const R = crcDivide(dividend, Gen)
  return { dividend, ...R, codeword: Data + R.remainder }
}
