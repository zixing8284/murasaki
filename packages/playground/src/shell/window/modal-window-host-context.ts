import { createContext, use } from 'react'

export interface ModalWindowHostValue {
  /** Desktop layer modal windows float in (same layer as the owner window). */
  container: HTMLElement | null
  /** Stacking order of the owner window; its modal sits right above it. */
  zIndex: number
  /** Whether the owner window is the foreground window. */
  active: boolean
  minimized: boolean
  /** Brings the owner window (and so its modal) to the front. */
  onActivate: () => void
  /** The owner window's frame, used to place a modal relative to it. */
  getOwnerFrame: () => HTMLElement | null
  /** Marks the owner as blocked while a modal is open; returns the release function. */
  block: () => () => void
}

export const ModalWindowHostContext = createContext<ModalWindowHostValue | null>(null)

export function useModalWindowHost(): ModalWindowHostValue | null {
  return use(ModalWindowHostContext)
}
