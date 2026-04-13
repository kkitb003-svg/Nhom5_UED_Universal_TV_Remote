# Member 03 Plan: Cast and Mirror

Replace `student-c` with the real student name in the branch.

## Branch

```text
feature/cast-mirror-student-c
```

## Main Ownership

- `app/src/main/java/com/ued/universaltvremote/ui/CastScreen.kt`
- `app/src/main/java/com/ued/universaltvremote/ui/MirrorScreen.kt`
- `app/src/main/java/com/ued/universaltvremote/network/LocalMediaServer.kt`
- `app/src/main/java/com/ued/universaltvremote/network/ScreenMirrorServer.kt`
- `app/src/main/java/com/ued/universaltvremote/network/ScreenMirrorService.kt`

## PR Split

PR 1:
- `feat: improve cast screen selection flow`
- `fix: surface local media server startup errors`

PR 2:
- `feat: add mirror session status panel`
- `fix: stop mirror service cleanly on session end`

PR 3:
- `refactor: extract shared stream status handling`
- `fix: validate local host address before starting stream`

## Commit Details

1. `feat: improve cast screen selection flow`
   - Files:
     - `CastScreen.kt`
   - Scope:
     - clarify file selection state
     - improve user guidance before starting cast

2. `fix: surface local media server startup errors`
   - Files:
     - `CastScreen.kt`
     - `LocalMediaServer.kt`
   - Scope:
     - report startup failures clearly
     - avoid silent cast failures

3. `feat: add mirror session status panel`
   - Files:
     - `MirrorScreen.kt`
   - Scope:
     - show active session state
     - show start and stop progress

4. `fix: stop mirror service cleanly on session end`
   - Files:
     - `MirrorScreen.kt`
     - `ScreenMirrorService.kt`
     - `ScreenMirrorServer.kt`
   - Scope:
     - prevent stale mirror sessions
     - release state when a session ends

5. `refactor: extract shared stream status handling`
   - Files:
     - `CastScreen.kt`
     - `MirrorScreen.kt`
   - Scope:
     - keep shared UI state consistent
     - avoid behavior changes beyond code structure

6. `fix: validate local host address before starting stream`
   - Files:
     - `LocalMediaServer.kt`
     - `ScreenMirrorServer.kt`
   - Scope:
     - reject invalid host values
     - fail early with clear messages
