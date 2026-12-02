import { afterEach, describe, expect, it } from 'vitest'
import { clampSplit, readSplit, writeSplit } from '../detail/split'

describe('split', () => {
  // 전역 localStorage 를 바꾼 테스트 뒤에 원래대로 돌린다
  const Original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  afterEach(() => {
    if (Original) Object.defineProperty(globalThis, 'localStorage', Original)
    else delete (globalThis as { localStorage?: Storage }).localStorage
  })
  it('clampSplit', () => {
    expect(clampSplit(100)).toBe(260)
    expect(clampSplit(900)).toBe(640)
    expect(clampSplit(401.6)).toBe(402)
  })
  it('저장소가 던져도 기본값', () => {
    const Bad = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
    expect(readSplit(Bad)).toBe(380)
    expect(() => writeSplit(500, Bad)).not.toThrow()
  })
  it('전역 localStorage 에 닿기만 해도 던지면 기본값', () => {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => { throw new Error('SecurityError') } })
    expect(readSplit()).toBe(380)
    expect(() => writeSplit(500)).not.toThrow()
  })
  it('저장된 이상값은 380', () => {
    expect(readSplit({ getItem: () => 'abc' })).toBe(380)
    expect(readSplit({ getItem: () => null })).toBe(380)
  })
  it('저장된 값은 범위 안으로 읽는다', () => {
    expect(readSplit({ getItem: () => '500' })).toBe(500)
    expect(readSplit({ getItem: () => '9999' })).toBe(640)
  })
  it('writeSplit 은 algo-split 키에 범위 안 값을 쓴다', () => {
    const Saved: Record<string, string> = {}
    writeSplit(1000, { setItem: (k, v) => { Saved[k] = v } })
    expect(Saved).toEqual({ 'algo-split': '640' })
  })
})
