# Implementation Plan - ReactScene

## Goal Description
Create a Next.js application that leverages Remotion to render dynamic animations in the browser. The unique feature is the integration with a local Claude CLI process to generate these animations on-the-fly based on user prompts.

## Proposed Changes

### Project Structure
- Initialize a new Next.js project (App Router).
- Install `remotion` and `@remotion/player`.

### Backend (Server Actions)
#### [NEW] [actions.ts](file:///Users/fausto/Software/ReactScene/app/actions.ts)
- Implement `generateCompositionCode(prompt: string)` server action.
- Logic:
    1.  Construct system prompt + user prompt string.
    2.  Spawn `claude -p "full_prompt_string"` process.
    3.  Capture stdout (generated code).
    4.  Sanitize output (remove markdown fences).
    5.  **Transpile Code**: Use `typescript` to transpile TS/JSX to standard JS (`React.createElement`).
    6.  Return code to client.

### Frontend
#### [NEW] [DynamicCompositionPlayer.tsx](file:///Users/fausto/Software/ReactScene/app/components/DynamicCompositionPlayer.tsx)
- Input field for user prompt.
- "Generate" button triggering the server action.
- Logic to compile the returned string into a React component using `new Function` (sandboxed evaluation logic).
- Render component using `<Player />`.

#### [MODIFY] [page.tsx](file:///Users/fausto/Software/ReactScene/app/page.tsx)
- Render the `DynamicCompositionPlayer`.

### Character Creation Feature (Completed 2026-01-26)
- Implemented `createCharacterComponent` in `app/actions.ts`.
- Added Creation Mode UI in `DynamicCompositionPlayer.tsx`.
- Verified end-to-end.

## Verification Plan

### Automated Tests
- None planned for the prototype phase.

### Manual Verification
1.  **Start Server**: `npm run dev`
2.  **Generate Animation**: Enter prompt "A rotating red square" in the UI.
3.  **Verify Output**:
    - Check if Claude CLI runs correctly on the server (logs).
    - Check if code is returned to client.
    - Check if `<Player />` renders the rotating red square.
4.  **Error Handling**: Test with invalid prompts or Claude failures.
