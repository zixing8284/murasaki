import { useRef, useState } from 'react'
import { useProcessActions } from '../../contexts/process'
import { useEventListener } from '../../lib/react/use-event-listener'
import { IFRAME_CONFIG } from './iframe-config'

export interface UseIframeWindowOptions {
  windowId: string
}

export interface UseIframeWindowReturn {
  iframeRef: React.RefCallback<HTMLIFrameElement>
  handleIframeLoad: () => void
  iframeLoaded: boolean
  isLoading: boolean
  focusIframe: () => void
  cancelIframeInteraction: () => void
  sandbox?: string
  referrerPolicy: typeof IFRAME_CONFIG.referrerPolicy
}

function postCancelMessage(iframe: HTMLIFrameElement): void {
  try {
    iframe.contentWindow?.postMessage({ type: 'murasaki:cancel' }, '*')
  }
  catch {

  }
}

function focusOwnerBody(iframe: HTMLIFrameElement): void {
  try {
    iframe.ownerDocument.body.focus()
  }
  catch {

  }
}

export function useIframeWindow({
  windowId,
}: UseIframeWindowOptions): UseIframeWindowReturn {
  const actions = useProcessActions()
  const [isLoading, setIsLoading] = useState(true)
  const iframeRef = useRef<HTMLIFrameElement | null>(null)

  const focusIframe = (): void => {
    iframeRef.current?.focus()
  }

  const setIframeRef = (el: HTMLIFrameElement | null): void => {
    iframeRef.current = el
  }

  const handleIframeLoad = (): void => {
    setIsLoading(false)
  }

  useEventListener(window, 'blur', () => {
    const iframe = iframeRef.current
    if (iframe?.ownerDocument.activeElement === iframe)
      actions.activate(windowId)
  })

  const cancelIframeInteraction = (): void => {
    const iframe = iframeRef.current
    if (!iframe)
      return
    postCancelMessage(iframe)
    focusOwnerBody(iframe)
  }

  return {
    iframeRef: setIframeRef,
    handleIframeLoad,
    iframeLoaded: !isLoading,
    isLoading,
    focusIframe,
    cancelIframeInteraction,
    referrerPolicy: IFRAME_CONFIG.referrerPolicy,
  }
}
