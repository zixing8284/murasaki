export function setDatasetValue(element: HTMLElement, key: string, value: string | null): void {
  if (value)
    element.dataset[key] = value
  else
    delete element.dataset[key]
}
