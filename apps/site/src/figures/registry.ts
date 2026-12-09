// figure id → 컴포넌트 : 폴더를 만들면 여기에도 적는다 (figures.test 가 폴더와 맞는지 본다)
import type { ComponentType } from 'react'
import NetFrameFormat from './net-frame-format'
import NetOsiLayers from './net-osi-layers'
import NetPingOutput from './net-ping-output'

export const Figures: Record<string, ComponentType> = {
  'net-frame-format': NetFrameFormat,
  'net-osi-layers': NetOsiLayers,
  'net-ping-output': NetPingOutput,
}
