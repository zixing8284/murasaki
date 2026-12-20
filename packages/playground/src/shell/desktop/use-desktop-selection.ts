import type { Dispatch, RefObject, SetStateAction } from 'react'
import type { ShellInputPoint, ShellInputSession, ShellInputSurface } from '../input/shell-input-registry'
import { useState } from 'react'
import { getScreenFromLocalMatrix, scaleMagnitude } from '../input/geometry'
import { useShellInputSurface } from '../input/shell-input-registry'

export const SELECTION_THRESHOLD = 2

export interface SelectionRect {
  startX: number
  startY: number
  currentX: number
  currentY: number
}

export function getSelectionBox(rect: SelectionRect): { left: number, top: number, width: number, height: number } {
  return {
    left: Math.min(rect.startX, rect.currentX),
    top: Math.min(rect.startY, rect.currentY),
    width: Math.abs(rect.currentX - rect.startX),
    height: Math.abs(rect.currentY - rect.startY),
  }
}

function mergeSelectedIds(baseIds: readonly string[], selectedIds: readonly string[]): string[] {
  return Array.from(new Set([
    ...baseIds,
    ...selectedIds,
  ]))
}

export interface UseDesktopSelectionOptions {
  desktopRef: RefObject<HTMLDivElement | null>
  desktopEl: HTMLDivElement | null
  clearDragPreview: () => void
}

export interface UseDesktopSelectionReturn {
  selectedIconIds: string[]
  setSelectedIconIds: Dispatch<SetStateAction<string[]>>
  selectionRect: SelectionRect | null
  handleIconSelect: (id: string, additive: boolean, preserveSelectedGroup: boolean) => void
}

export function useDesktopSelection({
  desktopRef,
  desktopEl,
  clearDragPreview,
}: UseDesktopSelectionOptions): UseDesktopSelectionReturn {
  const [selectedIconIds, setSelectedIconIds] = useState<string[]>([])
  const [selectionRect, setSelectionRect] = useState<SelectionRect | null>(null)

  const getDesktopPoint = (clientX: number, clientY: number): { x: number, y: number } | null => {
    const desktop = desktopRef.current
    if (!desktop)
      return null

    const rect = desktop.getBoundingClientRect()
    const scale = scaleMagnitude(getScreenFromLocalMatrix(desktop))
    return {
      x: Math.max(0, Math.min((clientX - rect.left) / scale, rect.width / scale)),
      y: Math.max(0, Math.min((clientY - rect.top) / scale, rect.height / scale)),
    }
  }

  const getIconIdsInSelection = (rect: SelectionRect): string[] => {
    const desktop = desktopRef.current
    if (!desktop)
      return []

    const desktopBounds = desktop.getBoundingClientRect()
    const scale = scaleMagnitude(getScreenFromLocalMatrix(desktop))
    const box = getSelectionBox(rect)
    const selectedIds: string[] = []

    desktop.querySelectorAll<HTMLElement>('[data-file-id]').forEach((iconEl) => {
      const id = iconEl.dataset.fileId
      if (!id)
        return

      const iconBounds = iconEl.getBoundingClientRect()
      const iconRect = {
        left: (iconBounds.left - desktopBounds.left) / scale,
        top: (iconBounds.top - desktopBounds.top) / scale,
        right: (iconBounds.right - desktopBounds.left) / scale,
        bottom: (iconBounds.bottom - desktopBounds.top) / scale,
      }

      if (
        box.left < iconRect.right
        && box.left + box.width > iconRect.left
        && box.top < iconRect.bottom
        && box.top + box.height > iconRect.top
      ) {
        selectedIds.push(id)
      }
    })

    return selectedIds
  }

  const handleIconSelect = (id: string, additive: boolean, preserveSelectedGroup: boolean): void => {
    setSelectedIconIds((currentIds) => {
      if (additive) {
        if (currentIds.includes(id))
          return currentIds.filter(selectedId => selectedId !== id)
        return [...currentIds, id]
      }

      if (preserveSelectedGroup && currentIds.includes(id))
        return currentIds

      return [id]
    })
  }

  const beginLassoSelection = (point: ShellInputPoint): ShellInputSession | null => {
    const start = getDesktopPoint(point.clientX, point.clientY)
    if (!start)
      return null

    desktopRef.current?.focus({ preventScroll: true })

    const drag = {
      startX: start.x,
      startY: start.y,
      additive: point.ctrlKey || point.metaKey,
      baseSelectedIds: point.ctrlKey || point.metaKey
        ? selectedIconIds
        : [],
      moved: false,
    }
    clearDragPreview()
    if (!drag.additive)
      setSelectedIconIds([])
    setSelectionRect({
      startX: start.x,
      startY: start.y,
      currentX: start.x,
      currentY: start.y,
    })

    const update = (nextPoint: ShellInputPoint): void => {
      const current = getDesktopPoint(nextPoint.clientX, nextPoint.clientY)
      if (!current)
        return

      const nextRect = {
        startX: drag.startX,
        startY: drag.startY,
        currentX: current.x,
        currentY: current.y,
      }

      if (!drag.moved) {
        if (
          Math.abs(current.x - drag.startX) < SELECTION_THRESHOLD
          && Math.abs(current.y - drag.startY) < SELECTION_THRESHOLD
        ) {
          return
        }
        drag.moved = true
      }

      setSelectionRect(nextRect)
      const idsInSelection = getIconIdsInSelection(nextRect)
      setSelectedIconIds(
        drag.additive
          ? mergeSelectedIds(drag.baseSelectedIds, idsInSelection)
          : idsInSelection,
      )
    }

    const finish = (): void => setSelectionRect(null)

    return {
      onMove: update,
      onEnd: finish,
      onCancel: finish,
    }
  }

  const lassoSurface: ShellInputSurface | null = desktopEl
    ? {
        id: 'desktop:lasso',
        element: desktopEl,
        priority: 100,
        contains(point) {
          return document.elementFromPoint(point.clientX, point.clientY) === desktopEl
        },
        onStart: beginLassoSelection,
      }
    : null
  useShellInputSurface(lassoSurface)

  return {
    selectedIconIds,
    setSelectedIconIds,
    selectionRect,
    handleIconSelect,
  }
}
