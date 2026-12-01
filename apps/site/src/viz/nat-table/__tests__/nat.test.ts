import { describe, expect, it } from 'vitest'
import { fmt, natFrames, natIn, natOut, type NatEntry } from '../nat'

const Cfg = { host: { ip: '10.0.0.1', port: 3345 }, server: { ip: '128.119.40.186', port: 80 }, publicIp: '138.76.29.7', publicPort: 5001 }

describe('natOut / natIn', () => {
  it('records LAN -> WAN pair and finds the host back by the public port', () => {
    const R = natOut([], Cfg.host, Cfg.publicIp, 5001)
    expect(R.Table).toEqual([{ lan: Cfg.host, wan: { ip: '138.76.29.7', port: 5001 } }])
    expect(fmt(R.wan)).toBe('138.76.29.7:5001')
    expect(natIn(R.Table, { ip: '138.76.29.7', port: 5001 })).toEqual(Cfg.host)
  })

  it('unknown port : no entry (outside cannot start a connection)', () => {
    expect(natIn([], { ip: '138.76.29.7', port: 5001 })).toBeUndefined()
  })

  it('same host again reuses its row', () => {
    const A = natOut([], Cfg.host, Cfg.publicIp, 5001)
    const B = natOut(A.Table, Cfg.host, Cfg.publicIp, 5002)
    expect(B.Table).toHaveLength(1)
    expect(B.wan.port).toBe(5001)
  })
})

describe('natFrames', () => {
  const F = natFrames(Cfg)

  it('six scenes, the table is empty until the router handles the first packet', () => {
    expect(F).toHaveLength(6)
    expect(F[0].table).toEqual([])
    expect(F[1].table as NatEntry[]).toHaveLength(1)
    expect(F.map((f) => f.at)).toEqual(['host', 'router', 'server', 'router', 'router', 'host'])
  })

  it('outgoing packet : source becomes public IP + generated port, destination stays', () => {
    expect(fmt(F[0].header.src)).toBe('10.0.0.1:3345')
    expect(fmt(F[2].header.src)).toBe('138.76.29.7:5001')
    expect(fmt(F[2].header.dst)).toBe('128.119.40.186:80')
    expect(F[2].hl).toBe('src')
  })

  it('reply : server answers the public address, router maps it back to the host', () => {
    expect(fmt(F[3].header.dst)).toBe('138.76.29.7:5001')
    expect(fmt(F[3].header.src)).toBe('128.119.40.186:80')
    expect(F[4].row).toBe(true)
    expect(fmt(F[5].header.dst)).toBe('10.0.0.1:3345')
    expect(F[5].hl).toBe('dst')
  })
})
