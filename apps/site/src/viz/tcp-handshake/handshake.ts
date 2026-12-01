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
  s2: '2. Server : ACK + SYN, ack = {c} + 1',
  s3: '3. Client : ACK, ack = {s} + 1 → connection 완료',
  done: 'connection 완료',
}

// 시작 번호 (원본 그림 Transport-Layer-14 의 값 : client 8000, server 15000)
export interface HandshakeSeq {
  client: number
  server: number
}

export const HandshakeSeqDefaults: HandshakeSeq = { client: 8000, server: 15000 }

// 라벨의 {c} {s} 를 시작 번호로 바꾼다
const fillSeq = (t: string, Q: HandshakeSeq) => t.replace(/\{c\}/g, String(Q.client)).replace(/\{s\}/g, String(Q.server))

export function buildHandshake(L: HandshakeLabels = HandshakeDefaults, Q: HandshakeSeq = HandshakeSeqDefaults): TimelineData {
  // 연결 설정 중에는 data 를 보내지 않으므로 세 번째 segment 도 client 의 seq 는 그대로 (노트)
  const Segs: Seg[] = [
    { from: 'client', label: 'SYN', kind: 'ctrl', seq: Q.client },
    { from: 'server', label: 'ACK + SYN', kind: 'ctrl', seq: Q.server, ack: Q.client + 1 },
    { from: 'client', label: 'ACK', kind: 'ctrl', seq: Q.client, ack: Q.server + 1 },
  ]
  const Scenes: Scene[] = [
    { upto: 1, text: fillSeq(L.s1, Q) },
    { upto: 2, text: fillSeq(L.s2, Q) },
    { upto: 3, text: fillSeq(L.s3, Q), done: true },
  ]
  return { Segs, Scenes, clientLabel: L.client, serverLabel: L.server, doneText: L.done }
}
