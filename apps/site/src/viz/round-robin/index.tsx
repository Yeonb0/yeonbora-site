// Round Robin : flow 별 queue 에서 순서대로 하나씩 꺼내 보낸다
import type { VizProps } from '../types'
import { RoundRobinView } from './RoundRobinView'

export default function RoundRobin({ values }: VizProps) {
  return (
    <div style={{ display: 'contents' }}>
      <RoundRobinView values={values} weighted={false} />
    </div>
  )
}
