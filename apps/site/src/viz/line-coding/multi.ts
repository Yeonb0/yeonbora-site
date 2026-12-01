// 다단계 line coding : bit 열을 칸 하나당 level 하나로 바꾼다
// AMI · MLT-3 · B8ZS · HDB3 는 -1 / 0 / +1 (+V · 0V · -V), 2B1Q 는 bit 쌍 하나당 ±1 · ±3
// 규칙은 wiki AMI · MLT-3 · B8ZS · HDB3 · 2B1Q 노트 그대로

export type Mark = 'B' | 'V'

// 치환 한 곳 : at 번째 칸부터 len 칸을 Symbols 로 바꾼다 (HDB3 는 직전 V 이후 1 의 개수와 홀짝)
export interface Sub {
  at: number
  len: number
  Symbols: string
  ones?: number
  parity?: 'odd' | 'even'
}

export interface Scrambled {
  // 원래 bit 를 그대로 AMI 로 보낸 파형
  Ami: number[]
  // 치환한 파형
  Out: number[]
  // 치환 안에서 V · B 가 놓인 칸
  Marks: Record<number, Mark>
  Subs: Sub[]
}

function check(bits: string): void {
  if (!/^[01]*$/.test(bits)) throw new Error(`bit 는 0 · 1 만 (${bits})`)
}

// 1 은 +V · -V 교대, 0 은 0V (첫 1 은 +V)
export function ami(bits: string): number[] {
  check(bits)
  const Out: number[] = []
  let Last = -1
  for (const b of bits) {
    if (b === '1') {
      Last = -Last
      Out.push(Last)
    } else Out.push(0)
  }
  return Out
}

// 1 이면 0 -> + -> 0 -> - 순서로 한 칸씩, 0 이면 앞이랑 똑같이 (처음은 0V, 직전 +, - 는 - 로 본다)
export function mlt3(bits: string): number[] {
  check(bits)
  const Out: number[] = []
  let Cur = 0
  let Prev = -1
  for (const b of bits) {
    if (b === '1') {
      if (Cur !== 0) {
        Prev = Cur
        Cur = 0
      } else Cur = -Prev
    }
    Out.push(Cur)
  }
  return Out
}

// 0 이 Zeros 개 이어지면 Symbols 로 바꾼다 : V 는 직전 pulse 와 같은 부호 (AMI 위반), B 는 반대 부호 (원래 rule)
// 치환 뒤에는 직전 pulse 가 마지막 V · B 의 부호가 된다
function scramble(bits: string, zeros: number, Symbols: (ones: number) => string): Scrambled {
  check(bits)
  const Out: number[] = []
  const Marks: Record<number, Mark> = {}
  const Subs: Sub[] = []
  let Last = -1
  // 직전 V 이후 1 의 개수
  let Ones = 0
  let i = 0
  while (i < bits.length) {
    if (bits.startsWith('0'.repeat(zeros), i)) {
      const Sym = Symbols(Ones)
      for (let j = 0; j < zeros; j++) {
        const c = Sym[j]
        if (c === '0') Out.push(0)
        else {
          // B 는 원래 rule 대로 부호를 뒤집고, V 는 직전 pulse 그대로
          if (c === 'B') Last = -Last
          Out.push(Last)
          Marks[i + j] = c as Mark
        }
      }
      const S: Sub = { at: i, len: zeros, Symbols: Sym }
      if (zeros === 4) {
        S.ones = Ones
        S.parity = Ones % 2 === 1 ? 'odd' : 'even'
      }
      Subs.push(S)
      Ones = 0
      i += zeros
    } else if (bits[i] === '1') {
      Last = -Last
      Out.push(Last)
      Ones++
      i++
    } else {
      Out.push(0)
      i++
    }
  }
  return { Ami: ami(bits), Out, Marks, Subs }
}

// 00000000 -> 000VB0VB
export function b8zs(bits: string): Scrambled {
  return scramble(bits, 8, () => '000VB0VB')
}

// 직전 V 이후 1 이 홀수면 0000 -> 000V, 짝수면 0000 -> B00V
export function hdb3(bits: string): Scrambled {
  return scramble(bits, 4, (ones) => (ones % 2 === 1 ? '000V' : 'B00V'))
}

// bit 쌍 하나 -> level 하나 : 앞 bit 0 이면 앞 level 과 부호 같음, 1 이면 반대 / 뒤 bit 0 이면 크기 1, 1 이면 크기 3
// 처음 앞 level 의 부호는 + 로 본다
export function twoB1Q(bits: string): number[] {
  check(bits)
  if (bits.length % 2 !== 0) throw new Error(`bit 는 짝수 개 (${bits.length}개)`)
  const Out: number[] = []
  let Sign = 1
  for (let i = 0; i < bits.length; i += 2) {
    if (bits[i] === '1') Sign = -Sign
    Out.push(Sign * (bits[i + 1] === '1' ? 3 : 1))
  }
  return Out
}
