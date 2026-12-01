// TCP 연결 해제 : 기본 3 단계와 half-close (ACK 먼저, 그동안 Server 의 단방향 data, 나중에 FIN)
import { useMemo } from 'react'
import { tweenMs, useSceneTime } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import { TimelineScene } from '../tcp-handshake/Timeline'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { buildTeardown, Modes, TeardownDefaults, type TeardownLabels, type TeardownMode } from './teardown'

const StepMs = 1100
const HoldMs = 2400

const { bg: Bg, primary: Primary } = Role

const readLabels = (v: unknown): TeardownLabels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<TeardownLabels>
  return { ...TeardownDefaults, ...Object.fromEntries(Object.entries(L).filter(([, x]) => typeof x === 'string')) }
}

export default function TcpTeardown({ values }: VizProps) {
  const Mode = (Modes.includes(values.mode as TeardownMode) ? values.mode : 'half-close') as TeardownMode
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Reduced = useReducedMotion()
  const Data = useMemo(() => buildTeardown(Mode, readLabels(values.labels)), [Mode, values.labels])

  const Steps = useSteps(Data.Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Data.Scenes.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const T = useSceneTime(k, Ms * 1.6, Reduced)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <TimelineScene Data={Data} k={k} T={T} Ms={Ms} Reduced={Reduced} label={Mode === 'half-close' ? 'TCP 연결 해제 (half-close)' : 'TCP 연결 해제'} />
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
