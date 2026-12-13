// FDMA sub-channel 수 문제 (원본 medium-access-control img_18) : 슬라이드 글을 그대로 (글머리 없음)
import { Slide } from '../mac-slide'

export default function NetFdmaExample() {
  return <Slide P="fig-net-fdma-example" bullet={false} items={[{ t: 'Suppose we divide a 20MHz channel into 1MHz sub-channels. If we need 100kHz of guard band, how many sub-channels can we make?' }]} />
}
