import { describe, expect, it } from 'vitest'
import { arpFrames, arpHosts, responders } from '../arp'

const Ip = '141.23.56.23'
const Mac = 'A4:6E:F4:59:83:AB'

describe('arpHosts', () => {
  it('asker first, the target sits at the chosen place with the given MAC', () => {
    const H = arpHosts(4, 2, Ip, Mac)
    expect(H).toHaveLength(4)
    expect(H[0].role).toBe('asker')
    expect(H[2]).toMatchObject({ ip: Ip, mac: Mac, role: 'target' })
    expect(new Set(H.map((h) => h.ip)).size).toBe(4)
  })

  it('target place is kept inside the LAN', () => {
    expect(arpHosts(3, 9, Ip, Mac).findIndex((h) => h.role === 'target')).toBe(2)
    expect(arpHosts(3, 0, Ip, Mac).findIndex((h) => h.role === 'target')).toBe(1)
  })
})

describe('responders / arpFrames', () => {
  it('only the host that owns the asked IP answers', () => {
    const H = arpHosts(4, 1, Ip, Mac)
    expect(responders(H, Ip)).toEqual([1])
    expect(responders(H, '141.23.56.99')).toEqual([])
  })

  it('four scenes : idle, broadcast, filter, reply', () => {
    const H = arpHosts(4, 1, Ip, Mac)
    expect(arpFrames(H, Ip).map((f) => f.kind)).toEqual(['idle', 'broadcast', 'filter', 'reply'])
  })

  it('nobody owns the IP : no reply scene', () => {
    const H = arpHosts(4, 1, Ip, Mac)
    expect(arpFrames(H, '141.23.56.99').map((f) => f.kind)).toEqual(['idle', 'broadcast', 'filter'])
  })
})
