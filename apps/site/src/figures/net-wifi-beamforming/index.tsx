// Array gain (beamforming) : TX 안테나 둘 → RX 안테나 하나 (원본 case-study-wi-fi img_9)
import { MimoPaths } from '../wifi-paths'

export default function NetWifiBeamforming() {
  return (
    <MimoPaths
      w={560}
      h={260}
      view={[60, 80]}
      tx={[
        [88, 190, 110],
        [80, 190, 315],
      ]}
      rx={[[600, 492, 210]]}
      links={[
        [212, 112, 470, 206],
        [212, 313, 470, 214],
      ]}
    />
  )
}
