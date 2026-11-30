# Murasaki

A Windows 98-themed React UI library — [`@murasaki-io/react98`](https://www.npmjs.com/package/@murasaki-io/react98)

- [Playground](https://zixing8284.github.io/murasaki/) · [Docs](https://zixing8284.github.io/murasaki/programs/docs/)

## Why

The millennium holds my childhood memories. Those chunky pixels, the classic desktop — I just wanted to recreate them with React.
Life is hard. Building this project genuinely makes me happy.

## Packages

- `packages/ui` — `@murasaki-io/react98` component library
- `packages/playground` — demo
- `packages/docs` — component docs
- `packages/community-service` — guestbook and chatbot API

## Getting Started

```bash
pnpm install          # 1. Install dependencies
pnpm ui:build:docs    # 2. Build UI library, docs, and embed into playground
pnpm play             # 3. Start the playground
```

Docs only: `pnpm docs:dev` → `http://localhost:3000/programs/docs/`

The Community window requires a separately configured service; see
[`packages/community-service/README.md`](packages/community-service/README.md).

My Documents stores its virtual files in the browser. Use the toolbar, Edit or
context menus, or Ctrl+X/C/V to cut, copy and paste files and folders. Delete
sends items to the Recycle Bin, where they can be restored; permanent deletion
is not available.

## Acknowledgements

- [98.css](https://jdan.github.io/98.css/) — CSS styling
- [React95](https://github.com/react95-io/React95) — component design reference
- [daedalOS](https://github.com/DustinBrett/daedalOS) — code organization and design
- [win99.dev](https://win99.dev/) — UI style reference
- [winclassic](https://github.com/tpenguinltg/winclassic) — theme variable definitions
- [classic-stylesheets](https://github.com/nielssp/classic-stylesheets) — theme resources

## License

MIT
