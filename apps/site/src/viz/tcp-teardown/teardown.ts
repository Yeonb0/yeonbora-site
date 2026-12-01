// TCP 연결 해제 : 기본 (FIN → ACK + FIN → ACK) 과 half-close (ACK 먼저, data 를 보낸 뒤 FIN)
import type { Scene, Seg, TimelineData } from '../tcp-handshake/timeline'

export type TeardownMode = 'half-close' | '기본'
export const Modes: TeardownMode[] = ['half-close', '기본']

export interface TeardownLabels {
  client: string
  server: string
  done: string
  // 기본
  b1: string
  b2: string
  b3: string
  // half-close
  h1: string
  h2: string
  h3: string
  h4: string
  h5: string
  // half-close 구간 표시
  half: string
  oneway: string
}

export const TeardownDefaults: TeardownLabels = {
  client: 'Client',
  server: 'Server',
  done: 'connection 종료',
  b1: '1. Client : FIN',
  b2: '2. Server : ACK + FIN',
  b3: '3. Client : ACK → connection 종료',
  h1: 'Client : FIN 전송 (Server 는 data 전송 중)',
  h2: 'Server : FIN 에 대한 ACK 먼저 전송',
  h3: '그동안 Server 의 단방향 data 전송',
  h4: 'data 전송 완료 후 Server : FIN 전송',
  h5: 'Client : ACK → connection 종료',
  half: 'half-close',
  oneway: '단방향 data',
}

export function buildTeardown(Mode: TeardownMode, L: TeardownLabels = TeardownDefaults): TimelineData {
  if (Mode === '기본') {
    const Segs: Seg[] = [
      { from: 'client', label: 'FIN', kind: 'ctrl' },
      { from: 'server', label: 'ACK + FIN', kind: 'ctrl' },
      { from: 'client', label: 'ACK', kind: 'ctrl' },
    ]
    const Scenes: Scene[] = [
      { upto: 1, text: L.b1 },
      { upto: 2, text: L.b2 },
      { upto: 3, text: L.b3, done: true },
    ]
    return { Segs, Scenes, clientLabel: L.client, serverLabel: L.server, doneText: L.done }
  }
  // half-close : Server 가 아직 보낼 data 가 있어 ACK 와 FIN 이 갈라진다
  const Segs: Seg[] = [
    { from: 'client', label: 'FIN', kind: 'ctrl' },
    { from: 'server', label: 'ACK', kind: 'ctrl' },
    { from: 'server', label: 'data', kind: 'data' },
    { from: 'server', label: 'data', kind: 'data' },
    { from: 'server', label: 'FIN', kind: 'ctrl' },
    { from: 'client', label: 'ACK', kind: 'ctrl' },
  ]
  const Scenes: Scene[] = [
    { upto: 1, text: L.h1 },
    { upto: 2, text: L.h2 },
    { upto: 4, text: L.h3 },
    { upto: 5, text: L.h4 },
    { upto: 6, text: L.h5, done: true },
  ]
  return {
    Segs,
    Scenes,
    Band: { from: 1, to: 4, lines: [L.half, L.oneway] },
    clientLabel: L.client,
    serverLabel: L.server,
    doneText: L.done,
  }
}
