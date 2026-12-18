// Diversity gain : TX 안테나 하나 → RX 안테나 둘 (원본 case-study-wi-fi img_8)
import { MimoPaths } from '../wifi-paths'

export default function NetWifiMimoDiversity() {
  return (
    <MimoPaths
      w={560}
      h={270}
      view={[30, 65]}
      tx={[[55, 160, 96]]}
      rx={[
        [563, 465, 96],
        [563, 465, 300],
      ]}
      links={[
        [182, 96, 440, 96],
        [182, 100, 440, 296],
      ]}
    />
  )
}
