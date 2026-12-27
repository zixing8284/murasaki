import { createContext, use } from 'react'

export type ListBoxSelectionMode = 'single' | 'none'

export interface ListBoxContextValue {
  /** Currently selected value (`undefined` when nothing is selected). */
  value: string | undefined
  /** Whether clicking or arrowing over a row selects it. */
  selectionMode: ListBoxSelectionMode
  /** Whether the whole list box is disabled. */
  disabled: boolean
  /** Selects a value without activating it (click, arrow keys, Space). */
  select: (value: string) => void
  /** Runs the consumer's activation for a value (double click, Enter). */
  activate: (value: string) => void
  /**
   * Records that a row mounted, unmounted or changed its disabled state, so the
   * root can recompute which row owns the tab stop.
   */
  optionsChanged: () => void
  /** The single enabled row that is currently tabbable, or `null`. */
  tabStopValue: string | null
  /** Moves the tab stop to a row after the user interacts with it. */
  setTabStopValue: (value: string) => void
  /** The row that currently holds DOM focus, once the list has been used. */
  focusValue: string | null
  setFocusValue: (value: string | null) => void
  /** Id applied to the list element, used for `aria-labelledby`. */
  listId: string
}

export const ListBoxContext = createContext<ListBoxContextValue | null>(null)

/**
 * Access the surrounding {@link ListBoxContextValue}.
 *
 * @throws If called outside of a `<ListBox>` root.
 */
export function useListBoxContext(component: string): ListBoxContextValue {
  const context = use(ListBoxContext)
  if (!context) {
    throw new Error(`${component} must be used within a <ListBox>`)
  }
  return context
}
