// Wi-Fi 세대 비교 : 802.11n · ac · ax · be 의 Year · Max channel width · Highest modulation · Max spatial streams · Max data rate (원본 case-study-wi-fi img_12)
// 원본의 "~46Gps" 는 그대로 옮긴다 (PR 에 적음)
import { WordTable } from '../words'

const P = 'fig-net-wifi-generations'
const Gen = (a: string, b: string) => (
  <>
    {a}
    <br />
    {b}
  </>
)

export default function NetWifiGenerations() {
  return (
    <WordTable
      p={P}
      head={['', Gen('802.11n', '(Wi-Fi 4)'), Gen('802.11ac', '(Wi-Fi 5)'), Gen('802.11ax', '(Wi-Fi 6)'), Gen('802.11be', '(Wi-Fi 7)')]}
      rows={[
        ['Year', '2009', '2014', '2019', '2024'],
        ['Max channel width', '40MHz', '160MHz', '160MHz', '320MHz'],
        ['Highest modulation', '64-QAM', '256-QAM', '1024-QAM', '4096-QAM'],
        ['Max spatial streams', '4', '8', '8', '16'],
        ['Max data rate', '600Mbps', '~6.9Gbps', '~9.6Gbps', '~46Gps'],
      ]}
    />
  )
}
