// Go-Back-N timeout case : 시간축 위로 Frame · ACK 이 오가고 송신 창 · R_n 이 옮겨진다 (원본 framing-error-control img_18)
import { ArqFlow } from '../arq'
import type { VizProps } from '../types'
import { GbnTimeout as Flow } from './flow'

export default function GbnTimeout({ values }: VizProps) {
  return <ArqFlow flow={Flow} values={values} />
}
