// 송수신 흐름 단계형 시각화 : 자료는 flow.ts (원본 framing-error-control 그림), 그리기는 ../arq
import { ArqFlow } from '../arq'
import type { VizProps } from '../types'
import { GbnWinSmall as Flow } from './flow'

export default function GbnWinSmall({ values }: VizProps) {
  return <ArqFlow flow={Flow} values={values} />
}
