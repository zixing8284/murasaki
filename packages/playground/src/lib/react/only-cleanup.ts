export function onlyCleanup(result: void | (() => void)): (() => void) | undefined {
  return typeof result === 'function'
    ? result
    : undefined
}
