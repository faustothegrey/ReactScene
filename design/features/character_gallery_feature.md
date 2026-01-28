# Character Gallery Feature - Implementation Plan

## Overview

Implement a "Character Gallery" to allow users to browse all created character components. This provides visibility into the library of assets available for scene composition.

## User Flow

1.  User clicks a "Gallery" tab/button in the main UI.
2.  The application fetches the list of available characters from the server.
3.  User sees a grid display of all characters.
    -   Each item shows the character's **Name**.
    -   Each item displays a **Visual Preview** of the character.
4.  (Optional/Future) User can click a character to copy its name to the prompt or delete it.

## Technical Design

### Backend (Server Action)

Implements the logic to retrieve the library of existing characters.

-   **File**: `app/actions.ts`
-   **Function**: `getCharacters()`
-   **Return Type**: `Promise<Array<{ name: string; code: string }>>`
-   **Logic**:
    1.  **Read Directory**: Scan `app/animations/` for all `.tsx` files.
    2.  **Filter**: Exclude `index.ts` and any non-component files.
    3.  **Process Each File**:
        -   Extract **Name** from filename (e.g., `FireDragon.tsx` -> `FireDragon`).
        -   Read **Content**.
        -   **Transpile**: Use TypeScript compiler (same settings as `createCharacterComponent`) to strip types and JSX, rendering standard JavaScript suitable for `new Function` execution on the client.
    4.  **Error Handling**: If a file fails to read or transpile, log the error and skip that specific file (returning partial results is better than failing entirely).

### Frontend (UI)

-   **Component**: `CharacterGallery.tsx`
    -   **Grid Layout**: A responsive grid (3-4 columns) displaying character cards.
    -   **Character Card**:
        -   **Visual Preview**: A square aspect-ratio box (e.g., 200x200px) where the character component is rendered.
        -   **Label**: Displays the character name (e.g., "FireDragon") below the preview.
    -   **Rendering Logic**:
        -   Since characters are simple visual primitives (no hooks/animation), they will be rendered directly as React components after `new Function` evaluation.
        -   They are isolated within the preview box to prevent style leakage.

-   **Integration**:
    -   **Location**: Inside `DynamicCompositionPlayer.tsx`.
    -   **Navigation**: Implement a **Tabbed Interface** at the top of the player controls:
        -   `[ Create Scene ]` - Existing prompt validation.
        -   `[ Create Character ]` - Character generation form.
        -   `[ Gallery ]` - The new grid view of created characters.
    -   **Empty State**: If no characters exist, display a message "No characters found. Create one!" with a call-to-action button switching to the "Create Character" tab.

## Implementation Tasks

### Task 1: Server Side `getCharacters`
-   Implement `getCharacters` in `app/actions.ts`.
-   Reuse existing transpilation logic (refactor to helper if needed).

### Task 2: Frontend Gallery Component
-   Create `app/components/CharacterGallery.tsx`.
-   Implement `CharacterCard` sub-component.
    -   Takes `code` and `name`.
    -   Evaluates code to get the Component.
    -   Renders Component in a card with safe error boundary.

### Task 3: UI Integration
-   Update `app/components/DynamicCompositionPlayer.tsx` (or `app/page.tsx`) to include the Gallery view, likely in a Tab or Toggle.

## Verification Plan

### Manual Verification
1.  **Empty State**: Check gallery when no characters exist.
2.  **Population**: Create 2-3 characters using "Create Character".
3.  **Visualization**: Open Gallery and verify all Created characters appear with correct visuals.
4.  **Persistence**: Reload page and ensure Gallery still loads characters.
