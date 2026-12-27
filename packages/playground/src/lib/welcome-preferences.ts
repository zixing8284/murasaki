import { createBooleanStore, PLAYGROUND_STORAGE_KEYS } from './persistence'

const showOnStartupStore = createBooleanStore(PLAYGROUND_STORAGE_KEYS.welcomeShowOnStartup, false)

export function shouldShowWelcomeOnStartup(): boolean {
  return showOnStartupStore.get()
}

export function setShowWelcomeOnStartup(show: boolean): void {
  showOnStartupStore.set(show)
}

export function subscribeShowWelcomeOnStartup(listener: () => void): () => void {
  return showOnStartupStore.subscribe(listener)
}
