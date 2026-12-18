// figure id → 컴포넌트 : 폴더를 만들면 여기에도 적는다 (figures.test 가 폴더와 맞는지 본다)
import type { ComponentType } from 'react'
import NetAlohaBackoff from './net-aloha-backoff'
import NetAlohaExampleThroughput from './net-aloha-example-throughput'
import NetAlohaExampleVulnerable from './net-aloha-example-vulnerable'
import NetCdmaChannel from './net-cdma-channel'
import NetCdmaCodes from './net-cdma-codes'
import NetCodeword2bit from './net-codeword-2bit'
import NetCodeword5bit from './net-codeword-5bit'
import NetCodingBlocks from './net-coding-blocks'
import NetConstellationError from './net-constellation-error'
import NetCrcErrorBit from './net-crc-error-bit'
import NetCrcPolys from './net-crc-polys'
import NetCsmaCaExample from './net-csma-ca-example'
import NetCsmaCdExample from './net-csma-cd-example'
import NetCsmaPersistence from './net-csma-persistence'
import NetFdma from './net-fdma'
import NetFdmaExample from './net-fdma-example'
import NetFrameFormat from './net-frame-format'
import NetFrameSeq0 from './net-frame-seq0'
import NetGbnRecvWindow from './net-gbn-recv-window'
import NetGbnSendWindow from './net-gbn-send-window'
import NetHammingTerritory from './net-hamming-territory'
import NetHammingVenn from './net-hamming-venn'
import NetMacProtocols from './net-mac-protocols'
import NetMod2Rules from './net-mod2-rules'
import NetOsiLayers from './net-osi-layers'
import NetParity2dErrors from './net-parity-2d-errors'
import NetParity2dFour from './net-parity-2d-four'
import NetParity2d from './net-parity-2d'
import NetParityTable from './net-parity-table'
import NetPingOutput from './net-ping-output'
import NetReservation from './net-reservation'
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
import NetTdma from './net-tdma'
import NetWalshRule from './net-walsh-rule'
import NetWalshW4 from './net-walsh-w4'
import NetWifiBeamforming from './net-wifi-beamforming'
import NetWifiChannels from './net-wifi-channels'
import NetWifiFading from './net-wifi-fading'
import NetWifiGenerations from './net-wifi-generations'
import NetWifiMcsRow31 from './net-wifi-mcs-row31'
import NetWifiMcsTable from './net-wifi-mcs-table'
import NetWifiMimoDiversity from './net-wifi-mimo-diversity'
import NetWifiMimoMux from './net-wifi-mimo-mux'
import NetWifiRxSensitivity from './net-wifi-rx-sensitivity'
import NetWifiSignalDistance from './net-wifi-signal-distance'
import NetWifiSisoMimo from './net-wifi-siso-mimo'

export const Figures: Record<string, ComponentType> = {
  'net-aloha-backoff': NetAlohaBackoff,
  'net-aloha-example-throughput': NetAlohaExampleThroughput,
  'net-aloha-example-vulnerable': NetAlohaExampleVulnerable,
  'net-cdma-channel': NetCdmaChannel,
  'net-cdma-codes': NetCdmaCodes,
  'net-codeword-2bit': NetCodeword2bit,
  'net-codeword-5bit': NetCodeword5bit,
  'net-coding-blocks': NetCodingBlocks,
  'net-constellation-error': NetConstellationError,
  'net-crc-error-bit': NetCrcErrorBit,
  'net-crc-polys': NetCrcPolys,
  'net-csma-ca-example': NetCsmaCaExample,
  'net-csma-cd-example': NetCsmaCdExample,
  'net-csma-persistence': NetCsmaPersistence,
  'net-fdma': NetFdma,
  'net-fdma-example': NetFdmaExample,
  'net-frame-format': NetFrameFormat,
  'net-frame-seq0': NetFrameSeq0,
  'net-gbn-recv-window': NetGbnRecvWindow,
  'net-gbn-send-window': NetGbnSendWindow,
  'net-hamming-territory': NetHammingTerritory,
  'net-hamming-venn': NetHammingVenn,
  'net-mac-protocols': NetMacProtocols,
  'net-mod2-rules': NetMod2Rules,
  'net-osi-layers': NetOsiLayers,
  'net-parity-2d': NetParity2d,
  'net-parity-2d-errors': NetParity2dErrors,
  'net-parity-2d-four': NetParity2dFour,
  'net-parity-table': NetParityTable,
  'net-ping-output': NetPingOutput,
  'net-reservation': NetReservation,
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
  'net-tdma': NetTdma,
  'net-walsh-rule': NetWalshRule,
  'net-walsh-w4': NetWalshW4,
  'net-wifi-beamforming': NetWifiBeamforming,
  'net-wifi-channels': NetWifiChannels,
  'net-wifi-fading': NetWifiFading,
  'net-wifi-generations': NetWifiGenerations,
  'net-wifi-mcs-row31': NetWifiMcsRow31,
  'net-wifi-mcs-table': NetWifiMcsTable,
  'net-wifi-mimo-diversity': NetWifiMimoDiversity,
  'net-wifi-mimo-mux': NetWifiMimoMux,
  'net-wifi-rx-sensitivity': NetWifiRxSensitivity,
  'net-wifi-signal-distance': NetWifiSignalDistance,
  'net-wifi-siso-mimo': NetWifiSisoMimo,
}
