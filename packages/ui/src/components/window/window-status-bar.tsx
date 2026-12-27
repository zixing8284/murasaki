import type { VariantProps } from 'class-variance-authority'

import { cva } from 'class-variance-authority'

import { cn } from '../../lib/utils'

// Canonical Win98 status bar: fixed to the window's bottom edge, flush to the
// left/right frame so the resize grip lands in the bottom-right corner, with a
// consistent top gap. Consumers should not re-pad the bar per window.
const statusBarVariants = cva([
  'flex',
  'shrink-0',
  'gap-px',
  'pt-1',
])

const statusBarFieldVariants = cva([
  'py-0.5',
  'px-1.5',
], {
  variants: {
    grow: {
      true: 'grow',
      false: 'grow-0',
    },
    /**
     * `etched` (default) draws the sunken `BDR_SUNKENOUTER` edge used by status
     * bar panels. `none` drops it for a plain text strip, as the Windows 98
     * Welcome screen uses for its "show this screen" line.
     */
    inset: {
      etched: 'shadow-(--shadow-status-field)',
      none: 'shadow-none',
    },
  },
  defaultVariants: {
    grow: true,
    inset: 'etched',
  },
})

export interface WindowStatusBarProps extends React.ComponentProps<'div'> {}

export function WindowStatusBar({
  children,
  className,
  ...props
}: WindowStatusBarProps): React.ReactElement {
  return (
    <div className={cn(statusBarVariants(), className)} {...props} data-window-status-bar="">
      {children}
    </div>
  )
}

export interface WindowStatusBarFieldProps
  extends React.ComponentProps<'div'>,
  VariantProps<typeof statusBarFieldVariants> {}

export function WindowStatusBarField({
  children,
  className,
  grow,
  inset,
  ...props
}: WindowStatusBarFieldProps): React.ReactElement {
  return (
    <div className={cn(statusBarFieldVariants({ grow, inset }), className)} {...props}>
      {children}
    </div>
  )
}
