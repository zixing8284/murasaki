import type { ChangeEvent, ReactElement, RefObject } from 'react'

interface LocalMediaFileInputProps {
  fileInputRef: RefObject<HTMLInputElement | null>
  acceptedMediaTypes: string
  onAddLocalFiles: (files: File[]) => void
}

export function LocalMediaFileInput({
  fileInputRef,
  acceptedMediaTypes,
  onAddLocalFiles,
}: LocalMediaFileInputProps): ReactElement {
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const files = Array.from(event.target.files ?? [])

    if (files.length)
      onAddLocalFiles(files)

    event.target.value = ''
  }

  return (
    <input
      ref={fileInputRef}
      type="file"
      accept={acceptedMediaTypes}
      multiple
      className="hidden"
      aria-label="Add media file"
      onChange={handleFileChange}
    />
  )
}
