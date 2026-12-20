import type { RefObject } from 'react'
import { useRef } from 'react'
import { connectMediaElement, getGlobalAudioCtx } from '../../../../lib/global-audio-context'
import { useMountEffect } from '../../../../lib/react/use-mount-effect'
import { useSync } from '../../../../lib/react/use-sync'

interface UseAudioVisualizerOptions {
  getMediaElement: () => HTMLMediaElement | null
  isPlaying: boolean
  isAudio: boolean
}

interface AnalysisData {
  frequency: Uint8Array<ArrayBuffer>
  timeDomain: Uint8Array<ArrayBuffer>
}

interface UseAudioVisualizerResult {
  analyserRef: RefObject<AnalyserNode | null>
  dataRef: RefObject<AnalysisData | null>
}

export type { AnalysisData }

export function useAudioVisualizer({ getMediaElement, isPlaying, isAudio }: UseAudioVisualizerOptions): UseAudioVisualizerResult {
  const analyserRef = useRef<AnalyserNode | null>(null)
  const dataRef = useRef<AnalysisData | null>(null)
  const connectedElementRef = useRef<HTMLMediaElement | null>(null)

  useSync(isAudio && isPlaying, (active) => {
    if (!active)
      return

    const el = getMediaElement()
    if (!el)
      return

    if (connectedElementRef.current === el)
      return

    const { ctx, masterGain } = getGlobalAudioCtx()

    if (ctx.state === 'suspended') {
      void ctx.resume()
    }

    const source = connectMediaElement(el)

    const prevAnalyser = analyserRef.current
    if (prevAnalyser) {
      prevAnalyser.disconnect()
      analyserRef.current = null
    }

    source.disconnect(masterGain)

    const analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.8

    source.connect(analyser)
    analyser.connect(masterGain)

    analyserRef.current = analyser
    connectedElementRef.current = el

    dataRef.current = {
      frequency: new Uint8Array(analyser.frequencyBinCount),
      timeDomain: new Uint8Array(analyser.fftSize),
    }
  })

  useMountEffect(() => () => {
    const el = connectedElementRef.current
    const analyser = analyserRef.current
    if (el && analyser) {
      const { masterGain, sourceCache } = getGlobalAudioCtx()
      const source = sourceCache.get(el)
      analyser.disconnect()
      if (source) {
        source.connect(masterGain)
      }
    }
    connectedElementRef.current = null
    analyserRef.current = null
    dataRef.current = null
  })

  return { analyserRef, dataRef }
}
