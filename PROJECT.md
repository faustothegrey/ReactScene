# PROJECT.md

This file contains shared project information for all AI agents working on this repository.

## Project Overview

ReactScene is a text-to-animation system that uses Claude CLI to generate Remotion composition components from user prompts. Users enter text in a web UI, Claude generates Remotion code server-side, and the animation renders directly in the browser DOM (no video export).

## General Guidelines

1. **Read Design Documents First**: Before implementing any modifications, always read and align with the design documents in the `design/` directory:
   - `design/implementation_plan.md` - Architecture decisions, proposed changes, and verification plan
   - `design/task.md` - Current task breakdown and progress tracking
   - `design/walkthrough.md` - Change log and verification results
2. **Simple Solutions**: Prefer simple and clear solutions. We'll deal with optimization later.
3. **Task Tracking**: Detail each task implementation in the `task.md` file.
4. **Update Design First**: Don't implement any changes without updating the design documents first.
5. **Approval Required**: Don't write any code without explicit user approval. Always ask for approval before implementing any code changes.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Animation**: Remotion + @remotion/player
- **Code Generation**: Claude CLI (spawned as server-side process)
- **Transpilation**: TypeScript (Server-side)

## Development Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
```

## Architecture

```
User Prompt → Server Action (spawns Claude CLI) → Generated Remotion Code → Client-side eval → <Player /> render
```

### Key Components

1. **Server Action** (`app/actions.ts`): Spawns Claude CLI with direct prompt. Sanitizes output and **transpiles TypeScript/JSX to JavaScript** using the `typescript` compiler before returning to client.

2. **Client Player** (`app/components/DynamicCompositionPlayer.tsx`):
   - Collects user prompt
   - Calls server action
   - Evaluates returned code into React component via `new Function` with React/Remotion in scope
   - Renders in `<Player />`

3. **Main Page** (`app/page.tsx`): Hosts DynamicCompositionPlayer

### Code Evaluation Pattern

Generated code is evaluated client-side with Remotion hooks injected:
```typescript
new Function('React', 'Remotion', `
  const { useCurrentFrame, useVideoConfig, interpolate, spring, Sequence, AbsoluteFill } = Remotion;
  ${code}
  return default;
`)(React, Remotion);
```

## Claude CLI Integration

The server action spawns Claude CLI: `claude -p "prompt"`. Prompts instruct Claude to generate self-contained Remotion components with only React/Remotion imports. Generated code must export a default function component.

## Project Status

This project is in active development. See `/design/` folder for architecture docs and task tracking.
