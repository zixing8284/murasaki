'use client'

import { ListBox, ListBoxItem } from '@murasaki-io/react98'
import { useState } from 'react'

const schemes = [
  { value: 'standard', label: 'Windows Standard' },
  { value: 'rainy', label: 'Rainy Day' },
  { value: 'rose', label: 'Rose' },
  { value: 'slate', label: 'Slate' },
  { value: 'spruce', label: 'Spruce' },
  { value: 'unavailable', label: 'Brick (unavailable)', disabled: true },
]

export function ListBoxControlledDemo(): React.ReactElement {
  const [scheme, setScheme] = useState('standard')
  const [activated, setActivated] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-2">
      <ListBox
        ariaLabel="Choose a color scheme"
        value={scheme}
        onValueChange={setScheme}
        onActivate={setActivated}
        className="h-28 w-64"
      >
        {schemes.map(item => (
          <ListBoxItem key={item.value} value={item.value} disabled={item.disabled}>{item.label}</ListBoxItem>
        ))}
      </ListBox>
      <p className="m-0 text-(--button-text)">
        Selected:
        {' '}
        {scheme}
      </p>
      <p className="m-0 text-(--gray-text)">
        {activated
          ? `Activated on double click or Enter: ${activated}`
          : 'Double-click a row or press Enter to activate it.'}
      </p>
    </div>
  )
}
