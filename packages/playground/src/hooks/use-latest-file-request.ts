import { useCallback, useEffect, useRef } from 'react'

export function useLatestFileRequest(): {
  begin: () => number
  isCurrent: (request: number) => boolean
} {
  const sequenceRef = useRef(0)
  const begin = useCallback(() => ++sequenceRef.current, [])
  const isCurrent = useCallback((request: number) => request === sequenceRef.current, [])

  useEffect(() => () => {
    sequenceRef.current++
  }, [])

  return { begin, isCurrent }
}
