import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { toValues } from '../../types'
import Config from '../config.json'
import TokenBucket from '../index'

describe('token-bucket render', () => {
  it('config 기본값으로 첫 장면이 그려진다', () => {
    const Html = renderToString(createElement(TokenBucket, { values: toValues(Config as never) })).replace(/&gt;/g, '>')
    expect(Html).toContain('<svg')
    expect(Html).toContain('처음 bucket 에 token 950 가득')
    expect(Html).not.toContain('NaN')
  })
})
