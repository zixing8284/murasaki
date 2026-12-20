import { createContext, use } from 'react'

export const Ie2NavigationContext = createContext<(url: string) => void>(() => undefined)

export function useIe2Navigate(): (url: string) => void {
  return use(Ie2NavigationContext)
}
