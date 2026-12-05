---
name: skills-update
description: Reinstall selected Vercel agent skills from their upstream repository.
disable-model-invocation: true
---
Run the workspace command to select and reinstall skills from
`vercel-labs/agent-skills`:

```bash
pnpm skills:update
```

This does not update skills from other sources or the project's own skills.
Review the selected skills and resulting changes before accepting an update.
