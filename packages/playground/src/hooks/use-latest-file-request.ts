import { useRef } from 'react'
import { useMountEffect } from '../lib/react/use-mount-effect'

export function useLatestFileRequest(): {
  begin: () => number
  isCurrent: (request: number) => boolean
} {
  const sequenceRef = useRef(0)

  useMountEffect(() => () => {
    sequenceRef.current++
  })

  return {
    begin: () => ++sequenceRef.current,
    isCurrent: request => request === sequenceRef.current,
  }
}
