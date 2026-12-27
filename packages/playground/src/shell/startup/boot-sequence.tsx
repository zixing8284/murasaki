import { APP_ID, getStartupAppIds } from '../../contexts/process/directory'
import { useProcessActions } from '../../contexts/process/hooks'
import { ensureCached } from '../../lib/asset-provisioner'
import { useMountEffect } from '../../lib/react/use-mount-effect'
import { shouldShowWelcomeOnStartup } from '../../lib/welcome-preferences'
import { warmSystemAppChunks } from './warm-app-chunks'

export function BootSequence(): null {
  const { open } = useProcessActions()

  useMountEffect(() => {
    getStartupAppIds().forEach(appId => open(appId))
    if (shouldShowWelcomeOnStartup())
      open(APP_ID.WELCOME)
    ensureCached(['critical', 'warm'])
    return warmSystemAppChunks()
  })

  return null
}
