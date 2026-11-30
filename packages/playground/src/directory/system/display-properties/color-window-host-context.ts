import { createContext, use } from 'react'

export interface ColorWindowHostValue {
  /** Desktop layer the Color window floats in (same layer as its parent window). */
  container: HTMLElement | null
  /** Stacking order of the parent window; the Color window sits right above it. */
  zIndex: number
  /** Whether the parent window is the foreground window. */
  active: boolean
  /** Brings the parent window (and so the Color window) to the front. */
  onActivate: () => void
}

export const ColorWindowHostContext = createContext<ColorWindowHostValue | null>(null)

export function useColorWindowHost(): ColorWindowHostValue | null {
  return use(ColorWindowHostContext)
}
