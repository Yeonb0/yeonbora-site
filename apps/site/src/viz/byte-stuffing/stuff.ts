// byte stuffing : data 안의 7E (flag) 는 7D 5E, 7D (escape) 는 7D 5D 로 바꿔 보낸다

export const Flag = '7E'
export const Esc = '7D'
const Code: Record<string, string> = { '7E': '5E', '7D': '5D' }
const Plain: Record<string, string> = { '5E': '7E', '5D': '7D' }

export type OutKind = 'flag' | 'data' | 'esc' | 'code'
export interface OutByte {
  byte: string
  kind: OutKind
}

export type FrameKind = 'start' | 'flag' | 'copy' | 'esc' | 'code' | 'endflag' | 'restore'

export interface Frame {
  kind: FrameKind
  // 지금 읽은 입력 byte 위치 (-1 은 없음)
  inPos: number
  out: OutByte[]
  rx: string[]
  // 복원 중 읽는 out 칸의 시작 위치와 개수 (복원 단계가 아니면 -1, 0)
  rxFrom: number
  rxLen: number
}

const ByteRe = /^[0-9a-fA-F]{2}$/

// "41 7E, 7d" → ['41', '7E', '7D']
export function parseBytes(text: string): string[] {
  const Tokens = text.split(/[\s,]+/).filter(Boolean)
  for (const t of Tokens) if (!ByteRe.test(t)) throw new Error(`byte 가 아님 : ${t}`)
  return Tokens.map((t) => t.toUpperCase())
}

export function stuff(Bytes: string[]): string[] {
  return Bytes.flatMap((b) => (Code[b] ? [Esc, Code[b]] : [b]))
}

export function unstuff(Bytes: string[]): string[] {
  const Out: string[] = []
  for (let i = 0; i < Bytes.length; i++) {
    if (Bytes[i] !== Esc) {
      Out.push(Bytes[i])
      continue
    }
    const Next = Plain[Bytes[i + 1]]
    if (!Next) throw new Error(`7D 뒤가 5E · 5D 가 아님 (위치 ${i})`)
    Out.push(Next)
    i++
  }
  return Out
}

// 한 장면 = 보내는 byte 하나 (escape 는 7D, 바꾼 byte 로 두 장면), 이어서 복원 byte 하나
export function frames(Bytes: string[]): Frame[] {
  const Out: Frame[] = [{ kind: 'start', inPos: -1, out: [], rx: [], rxFrom: -1, rxLen: 0 }]
  const out: OutByte[] = [{ byte: Flag, kind: 'flag' }]
  const push = (kind: FrameKind, inPos: number) => Out.push({ kind, inPos, out: [...out], rx: [], rxFrom: -1, rxLen: 0 })
  push('flag', -1)
  Bytes.forEach((b, i) => {
    if (Code[b]) {
      out.push({ byte: Esc, kind: 'esc' })
      push('esc', i)
      out.push({ byte: Code[b], kind: 'code' })
      push('code', i)
    } else {
      out.push({ byte: b, kind: 'data' })
      push('copy', i)
    }
  })
  out.push({ byte: Flag, kind: 'flag' })
  push('endflag', -1)
  // 복원 : flag 사이를 처음부터 읽는다
  const Rx: string[] = []
  let at = 1
  Bytes.forEach((b, i) => {
    const Len = Code[b] ? 2 : 1
    Rx.push(b)
    Out.push({ kind: 'restore', inPos: i, out: [...out], rx: [...Rx], rxFrom: at, rxLen: Len })
    at += Len
  })
  return Out
}
