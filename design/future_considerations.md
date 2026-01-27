# Future Considerations: Dynamic Component Access

> **Status**: Observations only. These items are documented for future reference and should NOT influence current development. Simplicity is the priority for now.

---

## 1. Component Discovery Mismatch

**Observation**: The server (`actions.ts`) discovers components by reading `.tsx` filenames from `app/animations/`, while the client imports from `app/animations/index.ts`. These two sources can drift out of sync.

**Scenario**: A developer adds `NewComponent.tsx` but forgets to export it from `index.ts`. Claude is told the component exists, but it's undefined at runtime.

**Future options**:
- Derive the component list from `index.ts` exports instead of filesystem
- Add a build-time check that validates sync between files and exports
- Use a single source of truth (e.g., auto-generate `index.ts` from directory contents)

*Note: The "Character Creation" feature (implemented Jan 2026) automatically updates `index.ts` when creating components, which reduces the risk of drift for generated components.*

---

## 2. Component Metadata for Claude

**Observation**: Claude only receives component names (e.g., `BlueCircle`, `FireBreathingDragon`). For effective composition, it may benefit from richer metadata.

**Useful metadata** (without props):
- Visual description: "A red dragon with animated fire breath"
- Animation behavior: looping vs. one-shot
- Approximate dimensions: helps with positioning/scaling decisions

**Future options**:
- JSDoc comments parsed at discovery time
- Separate manifest file (`animations/manifest.json`)
- Structured naming conventions

---

## 3. Positioning Responsibility — CONFIRMED CONSTRAINT

**Status**: Confirmed via testing (2026-01-26)

**Finding**: Components that use `AbsoluteFill` internally **cannot be animated** by wrapping them in transformed containers. When Claude generates code like:
```tsx
<div style={{ transform: `translateX(${x}px)` }}>
  <BlueCircle /> <!-- has AbsoluteFill inside -->
</div>
```
The internal `AbsoluteFill` escapes the transform context or collapses, resulting in a black/empty scene.

**Confirmed constraint**: Library components MUST be position-agnostic:
- No `AbsoluteFill` inside components
- No `position: absolute` internal styling
- Render only the visual element; let Claude handle all positioning

**Trade-off**:
- Self-positioning components are easier to use standalone but **cannot be composed/animated**
- Position-agnostic components require Claude to handle positioning but are fully composable

**Resolution**: Establish a component authoring convention—components render only visual content with no internal positioning. Document this as a requirement for the component library.

---

## 4. Code Transformation Robustness

**Observation**: The `evaluateComponent` function uses regex-based string replacement to handle imports and exports. This works for simple cases but may break on:
- Multi-line imports
- Complex export patterns (`export default memo(...)`)
- Type imports

**Future options**:
- Accept current limitations (simple generated code)
- Use an AST-based transformer (e.g., Babel) for robustness
- Add prompt instructions to constrain Claude's output patterns

---

## 5. Animation Timing Awareness

**Observation**: When a self-animated component is placed inside a `<Sequence>`, its `useCurrentFrame()` resets relative to the sequence start. Claude may need to understand this behavior for precise timing.

**Future options**:
- Document this as expected Remotion behavior
- Consider whether components should expose duration hints
- Add examples in the prompt showing sequence timing patterns

---

*Last updated: 2026-01-26*
