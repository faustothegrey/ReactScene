# Character Creation Feature - Implementation Plan
> **Status**: Implemented (2026-01-26)

## Overview

Add a "Create Character" feature that allows users to generate reusable, position-agnostic components via prompts. These components are saved to the `app/animations/` library and become available for scene composition.

## User Flow

1. User clicks "Create Character" button
2. User enters a prompt (e.g., "a red dragon with flames") and a component name (e.g., "FireDragon")
3. System generates the component code via Claude CLI
4. Component is saved to `app/animations/{ComponentName}.tsx`
5. `app/animations/index.ts` is updated to export the new component
6. User receives confirmation and the new character is immediately previewed in the player
7. Component is now available for scene prompts

## Design Decisions

### Separate from Scene Generation
- New button alongside existing "Generate" button
- Different server action with component-specific prompt constraints
- Component name is explicitly provided by user (avoids naming ambiguity)

### Component Constraints (enforced via prompt)
- No `AbsoluteFill` or absolute positioning
- No internal animation (static visual primitive)
- Self-contained: only React, no external dependencies
- Named export matching the filename

### File System Operations
- Server action writes `.tsx` file to `app/animations/`
- Server action appends export line to `app/animations/index.ts`
- Basic validation before saving (syntax check via TypeScript compiler)

## Implementation Tasks

### Task 1: Create Server Action
Create `createCharacterComponent` in `app/actions.ts`:
- Accept `prompt` and `componentName` parameters
- Validate component name (PascalCase, no conflicts)
- Generate code via Claude CLI with component-specific constraints
- Transpile/validate the generated TypeScript
- Write to `app/animations/{componentName}.tsx`
- Update `app/animations/index.ts` with new export
- Return success/error status and the generated component code

### Task 2: Update UI
Modify `DynamicCompositionPlayer.tsx`:
- Add "Create Character" button
- Add input field for component name (shown when creating character)
- Add state to toggle between "scene" and "character" creation modes
- Call appropriate server action based on mode
- Display success/error feedback
- If successful, evaluate and render the returned character code in the Player

### Task 3: Validation & Error Handling
- Validate component name format (must be valid PascalCase identifier)
- Check for existing component with same name (prevent overwrite)
- Validate generated code compiles without errors
- Provide clear error messages for each failure case

## File Changes Summary

| File | Change |
|------|--------|
| `app/actions.ts` | Add `createCharacterComponent` function |
| `app/components/DynamicCompositionPlayer.tsx` | Add character creation UI |
| `app/animations/index.ts` | Modified at runtime when components are created |
| `app/animations/*.tsx` | New files created at runtime |

## Out of Scope (Future Enhancements)

- Edit/delete existing characters
- Edit/delete existing characters
- Character gallery/browser
- Component props support
- Internal animation support for characters

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Generated code has AbsoluteFill | Explicit prompt instruction + could add code validation |
| Invalid component name | Validate before submission |
| Hot reload issues | User may need to refresh; document this limitation |
| Overwriting existing component | Check for conflicts before writing |
