// RAID-4 패리티 : 같은 위치 비트들의 XOR. 디스크 하나가 고장나도 나머지를 XOR 하면 복구된다

const BitsRe = /^[01]+$/

export function xorBits(...Blocks: string[]): string {
  if (Blocks.length === 0) return ''
  const Len = Blocks[0].length
  for (const b of Blocks) {
    if (!BitsRe.test(b)) throw new Error(`0 / 1 이 아닌 문자 : ${b}`)
    if (b.length !== Len) throw new Error('블록 길이가 다름')
  }
  let Out = ''
  for (let i = 0; i < Len; i++) Out += String(Blocks.reduce((s, b) => s ^ Number(b[i]), 0))
  return Out
}

export const parityOf = (Data: string[]) => xorBits(...Data)

export interface RecoverFrame {
  // 보이는 값 : 고장난 디스크의 비트 중 아직 복구하지 못한 곳은 '?'
  data: string[]
  parity: string
  failed: number
  // 지금까지 복구한 비트 수
  done: number
  // 방금 복구한 비트의 식 (예 : 1 ⊕ 0 ⊕ 1 ⊕ 0 = 0)
  eq: string
}

// 장면 : 정상 → 고장 → 비트마다 하나씩 복구
export function recoverFrames(Data: string[], failed: number): RecoverFrame[] {
  const P = parityOf(Data)
  const Len = Data[0].length
  // 고장난 디스크는 복구한 비트까지만 보이고 나머지는 '?'
  const View = (done: number): string[] => Data.map((d, i) => (i === failed ? d.slice(0, done) + '?'.repeat(Len - done) : d))
  const Frames: RecoverFrame[] = [{ data: [...Data], parity: P, failed: -1, done: 0, eq: '' }]
  Frames.push({ data: View(0), parity: P, failed, done: 0, eq: '' })
  for (let b = 0; b < Len; b++) {
    // 이 비트 자리의 나머지 디스크 비트 + 패리티를 XOR
    const Rest = Data.filter((_, i) => i !== failed).map((d) => d[b])
    const Bits = [...Rest, P[b]]
    const Val = Bits.reduce((s, x) => s ^ Number(x), 0)
    Frames.push({ data: View(b + 1), parity: P, failed, done: b + 1, eq: `${Bits.join(' ⊕ ')} = ${Val}` })
  }
  return Frames
}

export interface WriteFrame {
  stage: 'start' | 'read' | 'compute' | 'write'
  data: string[]
  parity: string
  // 계산 식 : P_new = (C_old ⊕ C_new) ⊕ P_old
  old?: { c: string; p: string }
  next?: { c: string; p: string }
  // 이 장면까지 일어난 I/O 횟수
  io: number
}

// 작은 쓰기 (감산적 패리티) : 옛 데이터 · 옛 패리티를 읽고 새 패리티를 계산해 둘 다 쓴다 = I/O 4번
export function smallWriteFrames(Data: string[], disk: number, newBlock: string): WriteFrame[] {
  const P = parityOf(Data)
  const Old = Data[disk]
  const NewP = xorBits(xorBits(Old, newBlock), P)
  const After = Data.map((d, i) => (i === disk ? newBlock : d))
  return [
    { stage: 'start', data: [...Data], parity: P, io: 0 },
    { stage: 'read', data: [...Data], parity: P, old: { c: Old, p: P }, io: 2 },
    { stage: 'compute', data: [...Data], parity: P, old: { c: Old, p: P }, next: { c: newBlock, p: NewP }, io: 2 },
    { stage: 'write', data: After, parity: NewP, old: { c: Old, p: P }, next: { c: newBlock, p: NewP }, io: 4 },
  ]
}
