import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Flow } from '../arq'
import { GbnLostAck } from '../gbn-lost-ack/flow'
import { GbnTimeout } from '../gbn-timeout/flow'
import { GbnWinFull } from '../gbn-win-full/flow'
import { GbnWinSmall } from '../gbn-win-small/flow'
import { SawSeqFlow } from '../saw-seq-flow/flow'
import { SrNak } from '../sr-nak/flow'
import { SrTimerSteps } from '../sr-timer-steps/flow'
import { ArqFlow } from '../arq'

const Flows: Record<string, [Flow, number]> = {
  'gbn-timeout': [GbnTimeout, 12],
  'gbn-lost-ack': [GbnLostAck, 8],
  'gbn-win-small': [GbnWinSmall, 5],
  'gbn-win-full': [GbnWinFull, 6],
  'saw-seq-flow': [SawSeqFlow, 10],
  'sr-nak': [SrNak, 9],
  'sr-timer-steps': [SrTimerSteps, 10],
}
const Values = { speed: 1, size: 460, loop: false }

describe.each(Object.entries(Flows))('흐름 자료 %s', (_id, [F, Count]) => {
  it('장면 수 · 시각은 앞으로만 간다', () => {
    expect(F.scenes).toHaveLength(Count)
    F.scenes.forEach((s, i) => {
      const From = s.t0 ?? F.scenes[i - 1]?.t ?? s.t
      expect(s.t).toBeGreaterThanOrEqual(From)
      if (i > 0) expect(From).toBeGreaterThanOrEqual(F.scenes[i - 1].t)
      expect(s.t).toBeLessThanOrEqual(F.end)
    })
  })
  it('메시지 · timer 는 보낸 뒤에 받고, 시간축 안에 있다', () => {
    for (const m of F.msgs) {
      expect(m.t1).toBeGreaterThan(m.t0)
      expect(m.t1).toBeLessThanOrEqual(F.end)
    }
    for (const b of F.timers) expect(b.t1).toBeGreaterThan(b.t0)
  })
  it('칸 번호 자리는 칸 줄 안에 있다', () => {
    for (const s of F.scenes) {
      if (F.send && s.send) for (const i of [s.send.sf ?? 0, s.send.sn ?? 0, ...s.send.out]) expect(i).toBeLessThan(F.send.seq.length)
      if (F.recv && s.recv) for (const i of [s.recv.rn, ...s.recv.marked]) expect(i).toBeLessThan(F.recv.seq.length)
    }
  })
  it('처음 장면을 그린다', () => {
    const Html = renderToStaticMarkup(<ArqFlow flow={F} values={Values} />)
    expect(Html).toContain(`1 / ${Count}`)
    expect(Html).toContain('Time')
  })
})

describe('흐름 엔진', () => {
  it('sr-timer-steps 는 원본 문장을 그림 아래 글로 보인다', () => {
    const Html = renderToStaticMarkup(<ArqFlow flow={SrTimerSteps} values={Values} />)
    expect(Html).toContain('1. Sender가 Frame 0, 1, 2, 3을 전송 (Timer를 Frame 0에 대해 시작)')
  })
})
