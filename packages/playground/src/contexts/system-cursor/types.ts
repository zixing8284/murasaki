export type SystemCursorKind = 'working' | 'busy'

export interface SystemCursorActions {
  register: (kind: SystemCursorKind) => () => void
}
