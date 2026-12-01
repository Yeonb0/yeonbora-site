// 4B5B : 4 bit 를 5 bit 로 바꾸는 표와 그 조건
// 표는 wiki 4B5B 노트의 그림 (Data Sequence · Encoded Sequence) 그대로

const Table: Record<string, string> = {
  '0000': '11110',
  '0001': '01001',
  '0010': '10100',
  '0011': '10101',
  '0100': '01010',
  '0101': '01011',
  '0110': '01110',
  '0111': '01111',
  '1000': '10010',
  '1001': '10011',
  '1010': '10110',
  '1011': '10111',
  '1100': '11010',
  '1101': '11011',
  '1110': '11100',
  '1111': '11101',
}

// 표의 순서대로 4 bit 16개
// 0000 부터 1111 까지 순서대로 (Object.keys 는 정수 모양 키를 먼저 돌려줘서 쓰지 않는다)
export const Nibbles: string[] = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, '0'))

export function encode4b5b(nibble: string): string {
  const Code = Table[nibble]
  if (!Code) throw new Error(`4 bit 0 · 1 만 (${nibble})`)
  return Code
}

// 조건 : 앞 둘 중 반드시 1 포함, 뒤 셋 중 반드시 1 포함
export function frontBackOk(code: string): boolean {
  return code.length === 5 && /^[01]{5}$/.test(code) && code.slice(0, 2).includes('1') && code.slice(2).includes('1')
}

// 가장 긴 0 연속 길이
export function maxZeroRun(bits: string): number {
  return Math.max(0, ...bits.split('1').map((s) => s.length))
}

// 4 bit 씩 자른다 (모자라는 끝은 버린다)
export function splitNibbles(bits: string): string[] {
  const Out: string[] = []
  for (let i = 0; i + 4 <= bits.length; i += 4) Out.push(bits.slice(i, i + 4))
  return Out
}
