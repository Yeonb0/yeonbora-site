// Polling : master 가 순서를 정한다. 보내고 싶으면 SEL 로 알리고, Poll 로 slave 가 보낼 게 있는지 묻는다
// slave 는 보낼 것이 있으면 data, 없으면 NAK. 그림 (Medium-Access-Control-02) 의 순서를 따른다

export type Station = 'M' | 'A' | 'B'
export type PollKind = 'sel' | 'poll' | 'data' | 'nak' | 'ack'

export interface PollScene {
  kind: PollKind
  from: Station
  to: Station
  // 위에서 아래로 몇 번째 메시지인지
  row: number
}

export interface PollInput {
  // master 가 보낼 data 가 있는지 (있으면 B 에게 SEL 로 시작)
  master: boolean
  a: boolean
  b: boolean
}

export function pollingScenes({ master, a, b }: PollInput): PollScene[] {
  const Out: PollScene[] = []
  const add = (kind: PollKind, from: Station, to: Station) => Out.push({ kind, from, to, row: Out.length })
  if (master) {
    add('sel', 'M', 'B')
    add('ack', 'B', 'M')
    add('data', 'M', 'B')
    add('ack', 'B', 'M')
  }
  for (const [S, Has] of [['A', a], ['B', b]] as const) {
    add('poll', 'M', S)
    if (Has) {
      add('data', S, 'M')
      add('ack', 'M', S)
    } else {
      add('nak', S, 'M')
    }
  }
  return Out
}
