// medium-access-control 글의 시간 흐름 시각화 (mac-time · mac-lanes · mac-space) : 처음 장면을 그리고 장면 수가 맞는지
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { VizComponent } from '../types'
import AlohaPure from '../aloha-pure'
import AlohaSlotted from '../aloha-slotted'
import AlohaVulnerable from '../aloha-vulnerable'
import CdmaDecode from '../cdma-decode'
import CdmaEncode from '../cdma-encode'
import CsmaCaAck from '../csma-ca-ack'
import CsmaCaCountdown from '../csma-ca-countdown'
import CsmaCdCollision from '../csma-cd-collision'
import CsmaSpaceTime from '../csma-space-time'
import PollingSelect from '../polling-select'

const Vizs: [string, VizComponent, number][] = [
  ['aloha-vulnerable', AlohaVulnerable, 7],
  ['aloha-pure', AlohaPure, 5],
  ['aloha-slotted', AlohaSlotted, 8],
  ['csma-space-time', CsmaSpaceTime, 6],
  ['csma-cd-collision', CsmaCdCollision, 7],
  ['csma-ca-countdown', CsmaCaCountdown, 11],
  ['csma-ca-ack', CsmaCaAck, 11],
  ['polling-select', PollingSelect, 11],
  ['cdma-encode', CdmaEncode, 5],
  ['cdma-decode', CdmaDecode, 9],
]
const Values = { speed: 1, size: 560, loop: false }

describe.each(Vizs)('%s', (_id, V, Count) => {
  it('처음 장면 (1 / 장면 수) 을 그린다', () => {
    const Html = renderToStaticMarkup(<V values={Values} />)
    expect(Html).toContain(`1 / ${Count}`)
    expect(Html).toMatch(/<svg[^>]*role="img"/)
  })
})
