import type { ListBoxContextValue, ListBoxSelectionMode } from './list-box-context'
import { cva } from 'class-variance-authority'

import * as React from 'react'

import { cn } from '../../lib/utils'
import { useScrollbar } from '../../primitives/scrollbar/use-scrollbar'
import { useTypeahead } from '../../primitives/use-typeahead'
import { ListBoxContext, useListBoxContext } from './list-box-context'

const listBoxVariants = cva([
  'relative',
  'box-border',
  'p-0.5',
  'overflow-hidden',
  'bg-(--window)',
  'text-(--window-text)',
  'shadow-(--shadow-border-field)',
])

// `useScrollbar` injects its bars into the scroll element's parent, so this
// wrapper is the positioning host and the list element owns the padding. The
// clipping element (the option row) owns its own left inset. See ADR 0008.
const viewportVariants = cva([
  'size-full',
  'overflow-y-auto',
  'overflow-x-hidden',
])

const listVariants = cva([
  'm-0',
  'list-none',
  'p-0',
  'outline-none',
])

const listBoxItemVariants = cva([
  'box-border',
  'flex',
  'w-full',
  'cursor-default',
  'select-none',
  'items-center',
  'gap-1.5',
  'py-0.5',
  'pl-1.5',
  'pr-1',
  'leading-3.25',
  'whitespace-nowrap',
  'outline-none',
  'text-(--window-text)',
  // Windows 98 list view: the selected row uses the highlight pair, and the
  // focused row — selected or not — carries the dotted focus rectangle.
  'focus:outline-dotted',
  'focus:outline-1',
  'focus:outline-(--window-text)',
  'focus:-outline-offset-1',
  'data-selected:bg-(--hilight)',
  'data-selected:text-(--hilight-text)',
  'data-selected:focus:outline-(--hilight-text)',
  'data-disabled:text-(--gray-text)',
  'data-selected:data-disabled:bg-(--gray-text)',
  'data-selected:data-disabled:text-(--window)',
])

function isTextInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement))
    return false
  if (target.isContentEditable)
    return true
  return target instanceof HTMLInputElement
    || target instanceof HTMLTextAreaElement
    || target instanceof HTMLSelectElement
}

/** Enabled rows in DOM order. Only ever called from effects and event handlers. */
function enabledOptions(list: HTMLElement | null): HTMLElement[] {
  if (!list)
    return []
  return Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'))
    .filter(option => option.getAttribute('aria-disabled') !== 'true')
}

function optionValue(option: HTMLElement | undefined): string | undefined {
  return option?.getAttribute('data-value') ?? undefined
}

export interface ListBoxProps extends Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onSelect'> {
  /** Selected value (controlled). */
  value?: string
  /** Initial selected value (uncontrolled). */
  defaultValue?: string
  /** Called with the next value when the selection changes. */
  onValueChange?: (value: string) => void
  /**
   * Called when a row is activated by double click or Enter. Activation is
   * separate from selection, as in the Windows 98 list box.
   */
  onActivate?: (value: string) => void
  /**
   * `'single'` (default) selects one row at a time. `'none'` keeps the list a
   * plain command list: rows take focus but never report a selection.
   */
  selectionMode?: ListBoxSelectionMode
  /** Disables every row and stops selection. */
  disabled?: boolean
  /**
   * Called when the user clicks the empty area of the list. By default that
   * clears an uncontrolled selection in `'single'` mode.
   */
  onEmptyAreaClick?: () => void
  /**
   * Accessible name for the list. It is applied to the `role="listbox"`
   * element, not the surrounding frame. Provide this or `aria-labelledby`.
   */
  ariaLabel?: string
  /** Id of the element that labels the list, e.g. a `<label htmlFor>` target. */
  ariaLabelledBy?: string
}

/**
 * The Windows 98 list box: a sunken white list of rows in which one row is
 * highlighted and the focused row carries a dotted rectangle.
 *
 * The root owns selection and keyboard behavior; compose it from `ListBoxItem`
 * children. Renders a sunken frame around a scrollable list with the library's
 * themed scrollbar.
 *
 * @example
 * ```tsx
 * <ListBox ariaLabel="Choose a topic" value={topic} onValueChange={setTopic} className="h-28 w-64">
 *   <ListBoxItem value="start">Get Started</ListBoxItem>
 *   <ListBoxItem value="about">About Murasaki</ListBoxItem>
 * </ListBox>
 * ```
 */
export function ListBox({
  value: valueProp,
  defaultValue,
  onValueChange,
  onActivate,
  selectionMode = 'single',
  disabled = false,
  className,
  children,
  onKeyDown,
  onEmptyAreaClick,
  ariaLabel,
  ariaLabelledBy,
  ref,
  ...props
}: ListBoxProps): React.ReactElement {
  const generatedId = React.useId()
  const listId = `${generatedId}-list`
  const isControlled = valueProp !== undefined
  const [internalValue, setInternalValue] = React.useState<string | undefined>(defaultValue)
  const value = isControlled ? valueProp : internalValue

  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const listRef = React.useRef<HTMLUListElement | null>(null)
  // Bumped when rows mount, unmount or change their disabled state.
  const [optionRevision, setOptionRevision] = React.useState(0)
  // The row the user last interacted with. `null` means "not used yet", so the
  // tab stop is derived from the selection or the first enabled row.
  const [requestedTabStop, setRequestedTabStop] = React.useState<string | null>(null)
  const [tabStopValue, setTabStopValue] = React.useState<string | null>(null)
  const [focusValue, setFocusValue] = React.useState<string | null>(null)

  useScrollbar(viewportRef)

  const optionsChanged = (): void => {
    setOptionRevision(revision => revision + 1)
  }

  // Resolve which single enabled row owns the tab stop. This is the only place
  // that reads the rendered rows for layout purposes, and it runs after commit.
  React.useLayoutEffect(() => {
    const enabled = enabledOptions(listRef.current)
    if (enabled.length === 0) {
      setTabStopValue(null)
      return
    }
    const enabledValues = enabled.map(option => optionValue(option))
    if (requestedTabStop !== null && enabledValues.includes(requestedTabStop)) {
      setTabStopValue(requestedTabStop)
      return
    }
    if (value !== undefined && enabledValues.includes(value)) {
      setTabStopValue(value)
      return
    }
    setTabStopValue(enabledValues[0] ?? null)
  }, [
    optionRevision,
    requestedTabStop,
    value,
    disabled,
  ])

  const select = (next: string): void => {
    if (disabled || selectionMode === 'none')
      return
    if (!isControlled)
      setInternalValue(next)
    if (next !== value)
      onValueChange?.(next)
  }

  const activate = (next: string): void => {
    if (disabled)
      return
    onActivate?.(next)
  }

  const focusOption = (option: HTMLElement | undefined, selectIt: boolean): void => {
    const next = optionValue(option)
    if (option === undefined || next === undefined)
      return
    setRequestedTabStop(next)
    setFocusValue(next)
    option.focus()
    if (selectIt)
      select(next)
  }

  const handleTypeaheadMatch = (search: string): void => {
    const options = enabledOptions(listRef.current)
    if (options.length === 0)
      return
    const active = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    const activeValue = active?.getAttribute('data-value') ?? null
    const activeIndex = activeValue === null
      ? -1
      : options.findIndex(option => optionValue(option) === activeValue)
    const ordered = activeIndex >= 0
      ? [
          ...options.slice(activeIndex + 1),
          ...options.slice(0, activeIndex + 1),
        ]
      : options
    const match = ordered.find(option => (option.textContent ?? '').trim().toLowerCase().startsWith(search))
    focusOption(match, selectionMode === 'single')
  }

  const typeahead = useTypeahead({
    enabled: !disabled,
    onMatch: handleTypeaheadMatch,
  })

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(event)
    if (event.defaultPrevented || disabled)
      return

    const options = enabledOptions(listRef.current)
    if (options.length === 0)
      return

    const active = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    const activeValue = active?.getAttribute('data-value') ?? null
    const currentIndex = activeValue === null
      ? -1
      : options.findIndex(option => optionValue(option) === activeValue)
    const focusSelects = selectionMode === 'single'
    const lastIndex = options.length - 1

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusOption(options[Math.min(currentIndex + 1, lastIndex)] ?? options[0], focusSelects)
        return
      case 'ArrowUp':
        event.preventDefault()
        focusOption(currentIndex <= 0
          ? options[0]
          : options[currentIndex - 1], focusSelects)
        return
      case 'Home':
        event.preventDefault()
        focusOption(options[0], focusSelects)
        return
      case 'End':
        event.preventDefault()
        focusOption(options[lastIndex], focusSelects)
        return
      case 'Enter': {
        if (activeValue === null || currentIndex === -1)
          return
        event.preventDefault()
        activate(activeValue)
        return
      }
      case ' ': {
        if (selectionMode === 'none' || activeValue === null || currentIndex === -1)
          return
        event.preventDefault()
        select(activeValue)
        return
      }
      default:
        break
    }

    if (event.key.length !== 1 || event.altKey || event.ctrlKey || event.metaKey)
      return
    if (isTextInput(event.target))
      return
    typeahead.onChar(event.key)
  }

  // A plain press on the list's blank area clears an uncontrolled selection, as
  // it does in a Windows 98 list box. Presses on a row are handled by the row.
  const handleRootClick = (event: React.MouseEvent<HTMLDivElement>): void => {
    if (disabled)
      return
    const viewport = viewportRef.current
    if (!(event.target instanceof Node) || !viewport?.contains(event.target))
      return
    const onOption = event.target instanceof Element
      ? event.target.closest('[role="option"]') !== null
      : false
    if (onOption)
      return
    if (onEmptyAreaClick) {
      onEmptyAreaClick()
      return
    }
    if (!isControlled && selectionMode === 'single')
      setInternalValue(undefined)
  }

  // Keep the selected row visible when selection changes from outside the list,
  // e.g. a topic button choosing which row is current.
  React.useLayoutEffect(() => {
    if (value === undefined)
      return
    const viewport = viewportRef.current
    if (!viewport)
      return
    const option = Array.from(viewport.querySelectorAll<HTMLElement>('[role="option"]'))
      .find(element => element.getAttribute('data-value') === value)
    if (!option)
      return
    const optionRect = option.getBoundingClientRect()
    const viewportRect = viewport.getBoundingClientRect()
    if (optionRect.top < viewportRect.top)
      viewport.scrollTop -= viewportRect.top - optionRect.top
    else if (optionRect.bottom > viewportRect.bottom)
      viewport.scrollTop += optionRect.bottom - viewportRect.bottom
  }, [value, optionRevision])

  const setRootRef = (node: HTMLDivElement | null): void => {
    if (typeof ref === 'function')
      ref(node)
    else if (ref)
      ref.current = node
  }

  const contextValue: ListBoxContextValue = {
    value,
    selectionMode,
    disabled,
    select,
    activate,
    optionsChanged,
    tabStopValue,
    setTabStopValue: setRequestedTabStop,
    focusValue,
    setFocusValue,
    listId,
  }

  return (
    <ListBoxContext value={contextValue}>
      <div
        ref={setRootRef}
        className={cn(listBoxVariants(), className)}
        data-disabled={disabled || undefined}
        data-selection-mode={selectionMode}
        onClick={handleRootClick}
        onKeyDown={handleKeyDown}
        {...props}
      >
        <div className={cn(viewportVariants())} ref={viewportRef}>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-disabled={disabled || undefined}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            className={cn(listVariants())}
            tabIndex={-1}
          >
            {children}
          </ul>
        </div>
      </div>
    </ListBoxContext>
  )
}

export interface ListBoxItemProps extends Omit<React.ComponentProps<'li'>, 'value' | 'onSelect'> {
  /** Value reported through `onValueChange` / `onActivate`. */
  value: string
  /** Disables this row; it is skipped by arrow keys and cannot be selected. */
  disabled?: boolean
  /**
   * Overrides the selected state derived from the root `value`. Useful when a
   * consumer keeps the selection elsewhere.
   */
  selected?: boolean
}

/**
 * One row of a `ListBox`. Renders `role="option"` with `aria-selected`, and
 * takes part in the roving tab stop so the whole list is a single tab stop.
 */
export function ListBoxItem({
  value,
  disabled = false,
  selected,
  className,
  children,
  onClick,
  onDoubleClick,
  ...props
}: ListBoxItemProps): React.ReactElement {
  const {
    value: selectedValue,
    selectionMode,
    disabled: listDisabled,
    select,
    activate,
    optionsChanged,
    tabStopValue,
    setTabStopValue,
    setFocusValue,
  } = useListBoxContext('ListBoxItem')
  const elementRef = React.useRef<HTMLLIElement | null>(null)
  const isDisabled = disabled || listDisabled
  const isSelected = selected ?? (selectionMode === 'single' && selectedValue === value)

  // Tell the root to recompute the tab stop whenever this row mounts, unmounts
  // or flips its disabled state. Runs after commit, never during render.
  React.useEffect(() => {
    optionsChanged()
    return () => optionsChanged()
  }, [isDisabled, optionsChanged])

  const handleClick = (event: React.MouseEvent<HTMLLIElement>): void => {
    onClick?.(event)
    if (event.defaultPrevented || isDisabled)
      return
    setTabStopValue(value)
    setFocusValue(value)
    elementRef.current?.focus()
    select(value)
  }

  const handleDoubleClick = (event: React.MouseEvent<HTMLLIElement>): void => {
    onDoubleClick?.(event)
    if (event.defaultPrevented || isDisabled)
      return
    activate(value)
  }

  return (
    <li
      ref={elementRef}
      role="option"
      aria-selected={isSelected}
      aria-disabled={isDisabled || undefined}
      data-value={value}
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      tabIndex={!isDisabled && tabStopValue === value
        ? 0
        : -1}
      className={cn(listBoxItemVariants(), className)}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      {...props}
    >
      {children}
    </li>
  )
}
