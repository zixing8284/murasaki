import { useState } from 'react'
import { assetPath } from '../../../lib/asset-path'
import {
  NETWORK_OFFLINE_ICON as NETWORK_OFFLINE_ICON_PATH,
  NETWORK_ONLINE_ICONS as NETWORK_ONLINE_ICON_PATHS,
} from '../../../lib/playground-assets'
import { useInterval } from '../../../lib/react/use-interval'
import { useNetworkStatus } from './use-network-status'

const NETWORK_ONLINE_ICONS = NETWORK_ONLINE_ICON_PATHS.map(path => assetPath(path))
const NETWORK_OFFLINE_ICON = assetPath(NETWORK_OFFLINE_ICON_PATH)
const ICON_CYCLE_MS = 3000

export function NetworkIcon(): React.ReactElement {
  const isOnline = useNetworkStatus()
  const [networkIconIndex, setNetworkIconIndex] = useState(0)

  useInterval(
    () => setNetworkIconIndex(index => (index + 1) % NETWORK_ONLINE_ICONS.length),
    isOnline
      ? ICON_CYCLE_MS
      : null,
  )

  return (
    <>
      {NETWORK_ONLINE_ICONS.map((src, index) => (
        <img
          key={src}
          className={isOnline && networkIconIndex === index
            ? 'mx-px'
            : 'hidden'}
          src={src}
          alt="Network connected"
          title="Connected"
        />
      ))}
      <img
        className={isOnline ? 'hidden' : 'mx-px'}
        src={NETWORK_OFFLINE_ICON}
        alt="Network disconnected"
        title="Disconnected"
      />
    </>
  )
}
