// Weighted Round Robin : Round Robin 에 weight 를 더해, 차례마다 weight 만큼 꺼내 보낸다
import { RoundRobinView } from '../round-robin/RoundRobinView'
import type { VizProps } from '../types'

export default function WeightedRoundRobin({ values }: VizProps) {
  return (
    <div style={{ display: 'contents' }}>
      <RoundRobinView values={values} weighted />
    </div>
  )
}
