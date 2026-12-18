// Pure ALOHA throughput 문제 (원본 medium-access-control img_4) : 슬라이드 글을 그대로
import { Slide } from '../mac-slide'

export default function NetAlohaExampleThroughput() {
  return (
    <Slide
      P="fig-net-aloha-example-throughput"
      items={[
        { t: 'A pure ALOHA network transmits 200-bit frames on a shared channel of 200kbps. What is the number of frames that are successfully sent if the system (all stations together) produces' },
        { t: 'a. 1000 frames per second', gap: true },
        { t: 'b. 500 frames per second' },
        { t: 'c. 250 frames per second' },
      ]}
    />
  )
}
