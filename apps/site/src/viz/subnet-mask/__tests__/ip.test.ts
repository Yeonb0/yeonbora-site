import { describe, expect, it } from 'vitest'
import { aggregate, commonLen, contains, formatIp, formatPrefix, hostCount, ipBits, lastOf, lookup, maskOf, networkOf, parseIp, parsePrefix, prefixRange } from '../ip'

describe('ip text', () => {
  it('parse · format round trip', () => {
    expect(parseIp('205.16.37.39')).toBe(0xcd102527)
    expect(formatIp(0xcd102527)).toBe('205.16.37.39')
    expect(formatIp(parseIp('255.255.255.255')!)).toBe('255.255.255.255')
  })
  it('rejects bad text', () => {
    for (const s of ['', '1.2.3', '1.2.3.256', '1.2.3.4.5', 'a.b.c.d', '1.2.3.-1', ' 1.2.3.4x']) expect(parseIp(s)).toBeNull()
  })
  it('32 bits', () => {
    expect(ipBits(parseIp('205.16.37.39')!)).toBe('11001101000100000010010100100111')
    expect(ipBits(0)).toBe('0'.repeat(32))
  })
})

describe('mask and range : 205.16.37.39/28 (Subnetting note)', () => {
  const Ip = parseIp('205.16.37.39')!
  it('mask', () => {
    expect(formatIp(maskOf(28))).toBe('255.255.255.240')
    expect(ipBits(maskOf(28))).toBe('11111111111111111111111111110000')
    expect(maskOf(0)).toBe(0)
    expect(formatIp(maskOf(32))).toBe('255.255.255.255')
  })
  it('first address : only the last 4 bits become 0', () => {
    expect(ipBits(networkOf(Ip, 28))).toBe('11001101000100000010010100100000')
    expect(formatIp(networkOf(Ip, 28))).toBe('205.16.37.32')
  })
  it('last address and host count', () => {
    expect(formatIp(lastOf(Ip, 28))).toBe('205.16.37.47')
    expect(hostCount(28)).toBe(16)
    expect(hostCount(0)).toBe(2 ** 32)
    expect(hostCount(32)).toBe(1)
  })
  it('mask 24 : 255.255.255.0 means 24 network bits', () => {
    expect(formatIp(maskOf(24))).toBe('255.255.255.0')
    expect(hostCount(24)).toBe(256)
  })
})

describe('prefix', () => {
  it('parse · format', () => {
    expect(parsePrefix('194.24.0.0/19')).toEqual({ addr: parseIp('194.24.0.0'), len: 19 })
    expect(formatPrefix({ addr: parseIp('194.24.12.0')!, len: 22 })).toBe('194.24.12.0/22')
    expect(parsePrefix('194.24.0.0')).toBeNull()
    expect(parsePrefix('194.24.0.0/33')).toBeNull()
    expect(parsePrefix('x/8')).toBeNull()
  })
  it('range', () => {
    const R = prefixRange(parsePrefix('194.24.12.0/22')!)
    expect([formatIp(R.first), formatIp(R.last)]).toEqual(['194.24.12.0', '194.24.15.255'])
    const L = prefixRange(parsePrefix('194.24.0.0/19')!)
    expect([formatIp(L.first), formatIp(L.last)]).toEqual(['194.24.0.0', '194.24.31.255'])
  })
  it('commonLen', () => {
    expect(commonLen(parseIp('194.24.0.0')!, parseIp('194.24.31.255')!)).toBe(19)
    expect(commonLen(5, 5)).toBe(32)
    expect(commonLen(0, 0x80000000)).toBe(0)
  })
})

describe('longest matching prefix (note : dest 194.24.14.72)', () => {
  const London = parsePrefix('194.24.0.0/19')!
  const Sf = parsePrefix('194.24.12.0/22')!
  const Dest = parseIp('194.24.14.72')!
  it('both contain the destination', () => {
    expect(contains(London, Dest)).toBe(true)
    expect(contains(Sf, Dest)).toBe(true)
  })
  it('the longer prefix (San Francisco) wins', () => {
    expect(lookup([London, Sf], Dest)).toBe(1)
    expect(lookup([Sf, London], Dest)).toBe(0)
  })
  it('falls back to the shorter one, or nothing', () => {
    expect(lookup([London, Sf], parseIp('194.24.2.5')!)).toBe(0)
    expect(lookup([London, Sf], parseIp('194.24.40.1')!)).toBe(-1)
  })
  it('equal length : the first one', () => {
    const A = parsePrefix('10.0.0.0/8')!
    expect(lookup([A, { ...A }], parseIp('10.1.1.1')!)).toBe(0)
  })
  it('unnormalized address still matches by its network', () => {
    expect(contains(parsePrefix('194.24.14.1/22')!, Dest)).toBe(true)
  })
})

describe('aggregate (Route Aggregation note : 3 places -> 194.24.0.0/19)', () => {
  const Three = ['194.24.0.0/21', '194.24.8.0/22', '194.24.16.0/20'].map((s) => parsePrefix(s)!)
  it('smallest prefix that includes all three', () => {
    expect(formatPrefix(aggregate(Three)!)).toBe('194.24.0.0/19')
  })
  it('the gap 12 ~ 15 is inside the aggregate but not in the three', () => {
    const Agg = aggregate(Three)!
    const Gap = parseIp('194.24.13.1')!
    expect(contains(Agg, Gap)).toBe(true)
    expect(Three.some((p) => contains(p, Gap))).toBe(false)
  })
  it('/28 style over-merging is avoided : a single prefix returns itself', () => {
    expect(formatPrefix(aggregate([Three[1]])!)).toBe('194.24.8.0/22')
  })
  it('empty', () => {
    expect(aggregate([])).toBeNull()
  })
})
