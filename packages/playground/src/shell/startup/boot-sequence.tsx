import { getStartupAppIds } from '../../contexts/process/directory'
import { useProcessActions } from '../../contexts/process/hooks'
import { ensureCached } from '../../lib/asset-provisioner'
import { useMountEffect } from '../../lib/react/use-mount-effect'
import { warmSystemAppChunks } from './warm-app-chunks'

export function BootSequence(): null {
  const { open } = useProcessActions()

  useMountEffect(() => {
    getStartupAppIds().forEach(appId => open(appId))
    ensureCached(['critical', 'warm'])
    return warmSystemAppChunks()
  })

  return null
}
