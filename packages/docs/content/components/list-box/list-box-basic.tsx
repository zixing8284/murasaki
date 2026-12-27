'use client'

import { ListBox, ListBoxItem } from '@murasaki-io/react98'

const topics = [
  { value: 'start', label: 'Get Started' },
  { value: 'make', label: 'Make It Yours' },
  { value: 'try', label: 'Try the Programs' },
  { value: 'about', label: 'About Murasaki' },
  { value: 'credits', label: 'Acknowledgments' },
]

export function ListBoxBasicDemo(): React.ReactElement {
  return (
    <ListBox ariaLabel="Choose a topic" defaultValue="start" className="h-28 w-64">
      {topics.map(topic => (
        <ListBoxItem key={topic.value} value={topic.value}>{topic.label}</ListBoxItem>
      ))}
    </ListBox>
  )
}
