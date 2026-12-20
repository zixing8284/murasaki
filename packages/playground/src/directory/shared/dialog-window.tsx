import type { ReactElement, ReactNode } from 'react'
import {
  useWindowContext,
  Window,
  WindowButtons,
  WindowCloseButton,
  WindowContent,
  WindowFrame,
  WindowOverlay,
  WindowTitle,
  WindowTitleBar,
} from '@murasaki-io/react98'

export interface DialogWindowProps {
  title: string
  onClose: () => void
  children: ReactNode
}

export function DialogWindow({
  title,
  onClose,
  children,
}: DialogWindowProps): ReactElement {
  const { state } = useWindowContext()

  return (
    <WindowOverlay positioning="absolute" className="z-50 flex items-center justify-center">
      <Window active={state.active} positioning="absolute">
        <WindowFrame className="relative">
          <WindowTitleBar>
            <WindowTitle>{title}</WindowTitle>
            <WindowButtons>
              <WindowCloseButton onClick={onClose} />
            </WindowButtons>
          </WindowTitleBar>
          <WindowContent>
            {children}
          </WindowContent>
        </WindowFrame>
      </Window>
    </WindowOverlay>
  )
}
