import type { ReactElement } from 'react'
import { Button, Divider } from '@murasaki-io/react98'
import { DialogWindow } from '../../../shared/dialog-window'

interface MediaImportErrorDialogProps {
  fileName: string
  message: string
  onClose: () => void
}

export function MediaImportErrorDialog({
  fileName,
  message,
  onClose,
}: MediaImportErrorDialogProps): ReactElement {
  return (
    <DialogWindow title={fileName ? 'Media Import Error' : 'Media Import'} onClose={onClose}>
      <div className="flex w-80 max-w-[90vw] flex-col gap-3 p-4">
        <div className="space-y-1">
          <p className="font-bold">{fileName ? 'Could not open local media file' : 'Media import'}</p>
          {fileName
            ? <p className="truncate text-(--gray-text)">{fileName}</p>
            : null}
        </div>

        <Divider />

        <p>{message}</p>

        <div className="flex justify-end">
          <Button className="px-6" onClick={onClose}>Close</Button>
        </div>
      </div>
    </DialogWindow>
  )
}
