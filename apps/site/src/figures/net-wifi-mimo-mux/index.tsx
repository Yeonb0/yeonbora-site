// Spatial multiplexing gain : TX 안테나 둘 → RX 안테나 둘, 네 경로 (원본 case-study-wi-fi img_7)
import { MimoPaths } from '../wifi-paths'

export default function NetWifiMimoMux() {
  return (
    <MimoPaths
      w={560}
      h={260}
      view={[60, 40]}
      tx={[
        [88, 190, 73],
        [82, 190, 273],
      ]}
      rx={[
        [595, 492, 70],
        [595, 492, 273],
      ]}
      links={[
        [212, 72, 470, 70],
        [212, 76, 470, 268],
        [212, 270, 470, 76],
        [212, 273, 470, 272],
      ]}
    />
  )
}
