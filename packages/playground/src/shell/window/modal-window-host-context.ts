import { createContext, use } from 'react'

export interface ModalWindowHostValue {
  container: HTMLElement | null
  zIndex: number
  active: boolean
  minimized: boolean
  onActivate: () => void
  getOwnerFrame: () => HTMLElement | null
  block: () => () => void
}

export const ModalWindowHostContext = createContext<ModalWindowHostValue | null>(null)

export function useModalWindowHost(): ModalWindowHostValue | null {
  return use(ModalWindowHostContext)
}
