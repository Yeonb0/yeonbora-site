// Pure ALOHA 충돌 없는 조건 문제 (원본 medium-access-control img_3) : 슬라이드 글을 그대로
import { Slide } from '../mac-slide'

export default function NetAlohaExampleVulnerable() {
  return <Slide P="fig-net-aloha-example-vulnerable" items={[{ t: 'A pure ALOHA network transmits 200-bit frames on a shared channel of 200kbps. What is the requirement to make this frame collision-free? (neglect propagation delay)' }]} />
}
