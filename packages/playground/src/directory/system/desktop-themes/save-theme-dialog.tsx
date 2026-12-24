import {
  Button,
  TextBox,
} from '@murasaki-io/react98'
import { useState } from 'react'
import { assetPath } from '../../../lib/asset-path'
import { ICON } from '../../../lib/icons'
import { ModalWindow } from '../../../shell/window/modal-window'

interface SaveThemeDialogProps {
  initialName: string
  onSave: (name: string) => void
  onCancel: () => void
}

export function SaveThemeDialog({ initialName, onSave, onCancel }: SaveThemeDialogProps): React.ReactElement {
  const [name, setName] = useState(initialName)
  const trimmed = name.trim()
  const canSubmit = trimmed.length > 0

  const handleSubmit = (): void => {
    if (!canSubmit)
      return
    onSave(trimmed)
  }

  return (
    <ModalWindow
      title="Save Theme"
      icon={(
        <img
          src={assetPath(ICON.themes.sm)}
          alt=""
          className="size-4 shrink-0 pixelated"
          draggable={false}
        />
      )}
      width={320}
      height={132}
      offset={{ left: 120, top: 96 }}
      contentClassName="p-3"
      onClose={onCancel}
    >
      <form
        className="flex h-full flex-col justify-between gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          handleSubmit()
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="save-theme-name-input" className="text-(--button-text)">
            Enter a name for this theme:
          </label>
          <TextBox
            id="save-theme-name-input"
            autoFocus
            value={name}
            maxLength={64}
            onValueChange={setName}
            className="w-full"
          />
        </div>

        <div className="flex justify-end gap-(--grouped-button-spacing)">
          <Button type="submit" primary disabled={!canSubmit} className="min-w-18">
            OK
          </Button>
          <Button type="button" onClick={onCancel} className="min-w-18">
            Cancel
          </Button>
        </div>
      </form>
    </ModalWindow>
  )
}

interface DeleteThemeDialogProps {
  themeName: string
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteThemeDialog({ themeName, onConfirm, onCancel }: DeleteThemeDialogProps): React.ReactElement {
  return (
    <ModalWindow
      title="Delete Theme"
      icon={(
        <img
          src={assetPath('/icons/help-16.png')}
          alt=""
          className="size-4 shrink-0 pixelated"
          draggable={false}
        />
      )}
      width={340}
      height={126}
      offset={{ left: 108, top: 104 }}
      contentClassName="p-3"
      onClose={onCancel}
    >
      <div className="flex h-full flex-col justify-between gap-3">
        <div className="flex items-start gap-3">
          <img
            src={assetPath('/icons/help-32.png')}
            alt=""
            className="size-8 shrink-0 pixelated"
            draggable={false}
          />
          <p className="pt-0.5 leading-snug text-(--button-text)">
            {`Are you sure you want to delete "${themeName}"?`}
          </p>
        </div>

        <div className="flex justify-end gap-(--grouped-button-spacing)">
          <Button onClick={onConfirm} className="min-w-18">
            Yes
          </Button>
          <Button primary onClick={onCancel} className="min-w-18">
            No
          </Button>
        </div>
      </div>
    </ModalWindow>
  )
}

interface ErrorMessageDialogProps {
  title: string
  message: string
  onClose: () => void
}

export function ErrorMessageDialog({ title, message, onClose }: ErrorMessageDialogProps): React.ReactElement {
  return (
    <ModalWindow
      title={title}
      icon={(
        <img
          src={assetPath('/icons/msg-error-16.png')}
          alt=""
          className="size-4 shrink-0 pixelated"
          draggable={false}
        />
      )}
      width={348}
      height={142}
      offset={{ left: 104, top: 96 }}
      contentClassName="p-3"
      onClose={onClose}
    >
      <div className="flex h-full flex-col justify-between gap-3">
        <div className="flex items-start gap-3">
          <img
            src={assetPath('/icons/msg-error-32.png')}
            alt=""
            className="size-8 shrink-0 pixelated"
            draggable={false}
          />
          <p className="pt-0.5 leading-snug text-(--button-text)">
            {message}
          </p>
        </div>

        <div className="flex justify-end">
          <Button primary onClick={onClose} className="min-w-18">
            OK
          </Button>
        </div>
      </div>
    </ModalWindow>
  )
}
