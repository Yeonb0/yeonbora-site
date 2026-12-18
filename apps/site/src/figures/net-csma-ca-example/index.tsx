// CSMA/CA 예제의 가정 (원본 medium-access-control img_12) : 슬라이드 글을 그대로 (원본은 첫 단 글머리가 잘려 있다)
import { Slide } from '../mac-slide'

export default function NetCsmaCaExample() {
  return (
    <Slide
      P="fig-net-csma-ca-example"
      bullet={false}
      items={[
        { t: 'Assumptions', sub: ['time slot = 20us', 'IFS = 50us', 'initial contention window: [0-31]', 'transmission time of a frame = 100us', 'propagation time = 0 (neglected)', 'no ACK'] },
        { t: 'Nodes A, B, C are in the same wireless LAN', sub: ['If node A transmits, node B and C both can see the signal'] },
        { t: 'Assume the channel has just become idle (e.g., right after a previous transmission), and all three nodes have a frame waiting to send', gap: true },
      ]}
    />
  )
}
