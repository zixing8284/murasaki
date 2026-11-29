# Next.js Usage

@murasaki-io/react98 is a client-first package for React Server Component frameworks. Import components from the package root, and import the stylesheet explicitly from your app root.

## App Router setup

Import the compiled stylesheet in your root layout:

```tsx
import '@murasaki-io/react98/globals.css'
```

Use the provider as a client boundary from a server-rendered tree:

```tsx
import { Button, ThemeProvider } from '@murasaki-io/react98'

export default function Page() {
  return (
    <ThemeProvider defaultTheme="windows-98" storageKey={null}>
      <Button>OK</Button>
    </ThemeProvider>
  )
}
```

For non-default themes, set the same theme on the server-rendered `<html>` element with `data-theme` and pass that value as `defaultTheme`. Browser storage is optional client persistence; it should not be the source of truth for the first server render.
