# ReactScene Tasks

- [x] Project Initialization <!-- id: 0 -->
    - [x] Initialize Next.js application <!-- id: 1 -->
    - [x] Install Remotion dependencies (`remotion`, `@remotion/player`) <!-- id: 2 -->
- [x] Backend Implementation <!-- id: 4 -->
    - [x] Implement `app/actions.ts` for Claude CLI integration <!-- id: 5 -->
- [x] Frontend Implementation <!-- id: 6 -->
    - [x] Create `app/components/DynamicCompositionPlayer.tsx` <!-- id: 7 -->
    - [x] Update `app/page.tsx` to include the player <!-- id: 8 -->
- [x] Verification <!-- id: 9 -->
    - [x] Verify Claude CLI integration works via Server Action <!-- id: 10 -->
    - [x] Verify Remotion Player renders generated components <!-- id: 11 -->
- [x] End-to-End Testing <!-- id: 13 -->
    - [x] Run automated browser test <!-- id: 14 -->
- [x] Character Creation Feature <!-- id: 15 -->
    - [x] End-to-End Verification <!-- id: 16 -->
        - [x] Verify creation UI works <!-- id: 17 -->
        - [x] Verify component file creation <!-- id: 18 -->
        - [x] Verify usage in scene <!-- id: 19 -->
    - [x] Preview character after creation <!-- id: 20 -->

- [x] Documentation Maintenance <!-- id: 21 -->
    - [x] Merge `.agent/general_guidelines.md` into `CLAUDE.md` <!-- id: 22 -->

- [x] Character Gallery Feature <!-- id: 23 -->
    - [x] Endpoint and Backend Logic <!-- id: 24 -->
        - [x] Refactor transpilation into `transpileCode` helper <!-- id: 32 -->
        - [x] Implement `getCharacters` Server Action <!-- id: 25 -->
    - [x] Frontend Implementation <!-- id: 26 -->
        - [x] Create `CharacterGallery` component <!-- id: 27 -->
        - [x] Integrate into `DynamicCompositionPlayer` logic <!-- id: 28 -->
    - [x] Verification <!-- id: 29 -->
        - [x] Verify gallery loads characters <!-- id: 30 -->
        - [x] Verify character previews render correctly <!-- id: 31 -->
