import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues } from '../../types'
import Config from '../config.json'
import FairQueueing from '../index'

describe('fair-queueing render', () => {
  it('config 기본값으로 첫 장면이 그려진다', () => {
    const Html = renderToString(createElement(FairQueueing, { values: toValues(Config as never) })).replace(/&gt;/g, '>')
    expect(Html).toContain('<svg')
    expect(Html).toContain('step 1 : S 가 모두 같음 → A > B > C 로 A 선택')
    expect(Html).not.toContain('NaN')
  })
})
