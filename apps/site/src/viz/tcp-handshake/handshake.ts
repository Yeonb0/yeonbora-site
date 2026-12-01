// 3-way handshake : SYN → ACK + SYN → ACK (노트 "3-Way Handshake" 의 절차 그대로)
import type { Scene, Seg, TimelineData } from './timeline'

export interface HandshakeLabels {
  client: string
  server: string
  s1: string
  s2: string
  s3: string
  done: string
}

export const HandshakeDefaults: HandshakeLabels = {
  client: 'Client',
  server: 'Server',
  s1: '1. Client : SYN',
  s2: '2. Server : ACK + SYN',
  s3: '3. Client : ACK → connection 완료',
  done: 'connection 완료',
}

export function buildHandshake(L: HandshakeLabels = HandshakeDefaults): TimelineData {
  const Segs: Seg[] = [
    { from: 'client', label: 'SYN', kind: 'ctrl' },
    { from: 'server', label: 'ACK + SYN', kind: 'ctrl' },
    { from: 'client', label: 'ACK', kind: 'ctrl' },
  ]
  const Scenes: Scene[] = [
    { upto: 1, text: L.s1 },
    { upto: 2, text: L.s2 },
    { upto: 3, text: L.s3, done: true },
  ]
  return { Segs, Scenes, clientLabel: L.client, serverLabel: L.server, doneText: L.done }
}
