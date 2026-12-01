// IP fragmentation : payload 를 MTU 에 맞춰 나누고 조각마다 offset · M flag 를 정한다
export const HeaderLen = 20

export interface Fragment {
  index: number
  // payload 안의 byte 범위 (start ~ end)
  start: number
  end: number
  len: number
  // Total length = header + payload 조각
  total: number
  // Fragmentation offset : start / 8
  offset: number
  // M flag : 뒤에 조각이 더 있으면 true
  more: boolean
}

export function fragmentPlan({ payload, mtu }: { payload: number; mtu: number }): Fragment[] {
  if (!(payload >= 1)) throw new Error('payload 는 1 byte 이상')
  // 마지막이 아닌 조각의 data 는 8 byte 의 배수
  const Max = Math.floor((mtu - HeaderLen) / 8) * 8
  if (!(Max >= 8)) throw new Error('mtu 는 header 20 + data 8 byte 이상')
  const Out: Fragment[] = []
  for (let start = 0; start < payload; start += Max) {
    const len = Math.min(Max, payload - start)
    Out.push({ index: Out.length, start, end: start + len - 1, len, total: HeaderLen + len, offset: start / 8, more: start + len < payload })
  }
  return Out
}
