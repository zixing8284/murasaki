import type { ReactNode } from 'react'
import { ScrollArea, TabPanel } from '@murasaki-io/react98'

interface ScrollableTabPanelProps {
  value: string
  className?: string
  children: ReactNode
}

export function ScrollableTabPanel({ value, className, children }: ScrollableTabPanelProps): React.ReactElement {
  return (
    <TabPanel value={value} className="flex min-h-0 flex-col p-0">
      <ScrollArea className="min-h-0 flex-1">
        <div className={`flex flex-col p-3${className
          ? ` ${className}`
          : ''}`}
        >
          {children}
        </div>
      </ScrollArea>
    </TabPanel>
  )
}
