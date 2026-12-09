// cmd 의 ping 8.8.8.8 실행 결과 : 화면 캡처를 글자 그대로 옮긴다 (원본 jk-0159)
const P = 'fig-net-ping-output'

const Lines = [
  'C:\\Users\\arang>ping 8.8.8.8',
  '',
  'Pinging 8.8.8.8 with 32 bytes of data:',
  'Reply from 8.8.8.8: bytes=32 time=35ms TTL=114',
  'Reply from 8.8.8.8: bytes=32 time=34ms TTL=114',
  'Reply from 8.8.8.8: bytes=32 time=35ms TTL=114',
  'Reply from 8.8.8.8: bytes=32 time=35ms TTL=114',
  '',
  'Ping statistics for 8.8.8.8:',
  '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),',
  'Approximate round trip times in milli-seconds:',
  '    Minimum = 34ms, Maximum = 35ms, Average = 34ms',
]

export default function NetPingOutput() {
  return (
    <pre className={`${P}-screen`}>
      <code>{Lines.join('\n')}</code>
    </pre>
  )
}
