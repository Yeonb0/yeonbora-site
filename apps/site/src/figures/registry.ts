// figure id → 컴포넌트 : 폴더를 만들면 여기에도 적는다 (figures.test 가 폴더와 맞는지 본다)
import type { ComponentType } from 'react'
import NetFrameFormat from './net-frame-format'
import NetFrameSeq0 from './net-frame-seq0'
import NetGbnRecvWindow from './net-gbn-recv-window'
import NetGbnSendWindow from './net-gbn-send-window'
import NetGbnWinFull from './net-gbn-win-full'
import NetGbnWinSmall from './net-gbn-win-small'
import NetOsiLayers from './net-osi-layers'
import NetPingOutput from './net-ping-output'
import NetSawAckLost from './net-saw-ack-lost'
import NetSawFrameLost from './net-saw-frame-lost'
import NetSawLateAck from './net-saw-late-ack'
import NetSawNormal from './net-saw-normal'
import NetSawSeqAckLost from './net-saw-seq-ack-lost'
import NetSawSeqFrameLost from './net-saw-seq-frame-lost'
import NetSawSeqNormal from './net-saw-seq-normal'
import NetSawTimeout from './net-saw-timeout'
import NetSawWait from './net-saw-wait'
import NetSrRecvWindow from './net-sr-recv-window'
import NetSrTimerSteps from './net-sr-timer-steps'

export const Figures: Record<string, ComponentType> = {
  'net-frame-format': NetFrameFormat,
  'net-frame-seq0': NetFrameSeq0,
  'net-gbn-recv-window': NetGbnRecvWindow,
  'net-gbn-send-window': NetGbnSendWindow,
  'net-gbn-win-full': NetGbnWinFull,
  'net-gbn-win-small': NetGbnWinSmall,
  'net-osi-layers': NetOsiLayers,
  'net-ping-output': NetPingOutput,
  'net-saw-ack-lost': NetSawAckLost,
  'net-saw-frame-lost': NetSawFrameLost,
  'net-saw-late-ack': NetSawLateAck,
  'net-saw-normal': NetSawNormal,
  'net-saw-seq-ack-lost': NetSawSeqAckLost,
  'net-saw-seq-frame-lost': NetSawSeqFrameLost,
  'net-saw-seq-normal': NetSawSeqNormal,
  'net-saw-timeout': NetSawTimeout,
  'net-saw-wait': NetSawWait,
  'net-sr-recv-window': NetSrRecvWindow,
  'net-sr-timer-steps': NetSrTimerSteps,
}
