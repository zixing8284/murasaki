export interface GlobalAudioCtx {
  ctx: AudioContext
  masterGain: GainNode
  sourceCache: WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>
}

let instance: GlobalAudioCtx | null = null

function createInstance(): GlobalAudioCtx {
  const ctx = new AudioContext()
  const masterGain = ctx.createGain()
  masterGain.gain.value = 0.75
  masterGain.connect(ctx.destination)
  return {
    ctx,
    masterGain,
    sourceCache: new WeakMap(),
  }
}

export function getGlobalAudioCtx(): GlobalAudioCtx {
  if (!instance) {
    instance = createInstance()
  }
  return instance
}

export function connectMediaElement(el: HTMLMediaElement): MediaElementAudioSourceNode {
  const { ctx, masterGain, sourceCache } = getGlobalAudioCtx()

  if (ctx.state === 'suspended') {
    void ctx.resume()
  }

  let source = sourceCache.get(el)
  if (!source) {
    source = ctx.createMediaElementSource(el)
    source.connect(masterGain)
    sourceCache.set(el, source)
  }
  return source
}
