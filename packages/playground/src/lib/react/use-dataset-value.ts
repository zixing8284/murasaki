import { useEffect } from 'react'
import { setDatasetValue } from '../dom'

export function useDatasetValue(element: HTMLElement | null, key: string, value: string | null): void {
  useEffect(() => {
    if (!element)
      return
    setDatasetValue(element, key, value)
    return () => setDatasetValue(element, key, null)
  }, [element, key, value])
}
