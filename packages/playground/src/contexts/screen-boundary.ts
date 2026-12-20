import type { RefObject } from 'react'
import { createContext, use } from 'react'

export const ScreenBoundaryContext = createContext<RefObject<Element | null> | null>(null)

export function useScreenBoundary(): RefObject<Element | null> | null {
  return use(ScreenBoundaryContext)
}
