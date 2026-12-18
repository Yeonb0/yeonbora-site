// medium-access-control 글의 시간 흐름 시각화 (mac-time · mac-lanes · mac-space) : 처음 장면을 그리고 장면 수 · 장면 설명 수가 맞는지
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { VizComponent } from '../types'
import AlohaPure, { SceneNotes as AlohaPureNotes } from '../aloha-pure'
import AlohaSlotted, { SceneNotes as AlohaSlottedNotes } from '../aloha-slotted'
import AlohaVulnerable, { SceneNotes as AlohaVulnerableNotes } from '../aloha-vulnerable'
import CdmaDecode, { SceneNotes as CdmaDecodeNotes } from '../cdma-decode'
import CdmaEncode, { SceneNotes as CdmaEncodeNotes } from '../cdma-encode'
import CsmaCaAck, { SceneNotes as CsmaCaAckNotes } from '../csma-ca-ack'
import CsmaCaCountdown, { SceneNotes as CsmaCaCountdownNotes } from '../csma-ca-countdown'
import CsmaCdCollision, { SceneNotes as CsmaCdCollisionNotes } from '../csma-cd-collision'
import CsmaSpaceTime, { SceneNotes as CsmaSpaceTimeNotes } from '../csma-space-time'
import PollingSelect, { SceneNotes as PollingSelectNotes } from '../polling-select'

const Vizs: [string, VizComponent, number, string[]][] = [
  ['aloha-vulnerable', AlohaVulnerable, 7, AlohaVulnerableNotes],
  ['aloha-pure', AlohaPure, 5, AlohaPureNotes],
  ['aloha-slotted', AlohaSlotted, 8, AlohaSlottedNotes],
  ['csma-space-time', CsmaSpaceTime, 6, CsmaSpaceTimeNotes],
  ['csma-cd-collision', CsmaCdCollision, 7, CsmaCdCollisionNotes],
  ['csma-ca-countdown', CsmaCaCountdown, 11, CsmaCaCountdownNotes],
  ['csma-ca-ack', CsmaCaAck, 11, CsmaCaAckNotes],
  ['polling-select', PollingSelect, 11, PollingSelectNotes],
  ['cdma-encode', CdmaEncode, 5, CdmaEncodeNotes],
  ['cdma-decode', CdmaDecode, 9, CdmaDecodeNotes],
]
const Values = { speed: 1, size: 560, loop: false }

describe.each(Vizs)('%s', (_id, V, Count, Notes) => {
  it('처음 장면 (1 / 장면 수) 을 그린다', () => {
    const Html = renderToStaticMarkup(<V values={Values} />)
    expect(Html).toContain(`1 / ${Count}`)
    expect(Html).toMatch(/<svg[^>]*role="img"/)
  })
  it('장면마다 한 줄 설명이 하나씩 있고, 모든 설명을 목록으로 그리며 처음 장면 줄을 표시한다', () => {
    expect(Notes).toHaveLength(Count)
    expect(Notes.every((n) => n.trim().length > 0)).toBe(true)
    const Html = renderToStaticMarkup(<V values={Values} />)
    expect(Html).toContain('aria-current="step"')
    for (const N of Notes) expect(Html).toContain(N.replaceAll("'", '&#x27;'))
  })
})
