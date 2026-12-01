// TCP 3-way handshake : client · server 두 줄 사이로 SYN · ACK + SYN · ACK 가 차례로 오간다
import { useMemo } from 'react'
import { tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { buildHandshake, HandshakeDefaults, type HandshakeLabels, type HandshakeSeq } from './handshake'
import { TimelineScene } from './Timeline'

const StepMs = 1100
const HoldMs = 2400

const { bg: Bg, primary: Primary } = Role

const readLabels = (v: unknown): HandshakeLabels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<HandshakeLabels>
  return { ...HandshakeDefaults, ...Object.fromEntries(Object.entries(L).filter(([, x]) => typeof x === 'string')) }
}

export default function TcpHandshake({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const Seq: HandshakeSeq = { client: Math.round(Number(values.clientSeq) || 8000), server: Math.round(Number(values.serverSeq) || 15000) }
  const Data = useMemo(() => buildHandshake(readLabels(values.labels), Seq), [values.labels, Seq.client, Seq.server])

  const Steps = useSteps(Data.Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Data.Scenes.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  // 새 segment 는 전환 시간 동안 앞으로 뻗는다
  const T = useSceneTime(k, Ms * 1.6, Reduced)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <TimelineScene Data={Data} k={k} T={T} Ms={Ms} Reduced={Reduced} label="TCP 3-way handshake" />
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
