# Member 05 Plan: Apps, Macro, and Extra TV Brands

Replace `student-e` with the real student name in the branch.

## Branch

```text
feature/apps-macro-multibrand-student-e
```

## Main Ownership

- `app/src/main/java/com/ued/universaltvremote/ui/AppsScreen.kt`
- `app/src/main/java/com/ued/universaltvremote/ui/MacroScreen.kt`
- `app/src/main/java/com/ued/universaltvremote/data/MacroManager.kt`
- `app/src/main/java/com/ued/universaltvremote/network/SonyBraviaRepository.kt`
- `app/src/main/java/com/ued/universaltvremote/network/RokuRemoteRepository.kt`
- `app/src/main/java/com/ued/universaltvremote/network/VidaaRepository.kt`
- `app/src/main/java/com/ued/universaltvremote/network/VizioRepository.kt`
- `app/src/test/java/com/ued/universaltvremote/model/TvAppTest.kt`

## PR Split

PR 1:
- `feat: improve installed apps loading and grouping`
- `fix: prevent invalid app launch requests`

PR 2:
- `feat: improve macro create and delete flow`
- `fix: normalize sony and roku app parsing`

PR 3:
- `feat: add basic connection feedback for vidaa and vizio`
- `test: add tv app model coverage`

## Commit Details

1. `feat: improve installed apps loading and grouping`
   - Files:
     - `AppsScreen.kt`
     - `MainViewModel.kt`
   - Scope:
     - improve loading state
     - group or sort installed apps clearly

2. `fix: prevent invalid app launch requests`
   - Files:
     - `AppsScreen.kt`
     - `MainViewModel.kt`
   - Scope:
     - block empty or invalid launches
     - keep connected-state checks explicit

3. `feat: improve macro create and delete flow`
   - Files:
     - `MacroScreen.kt`
     - `MacroManager.kt`
   - Scope:
     - make macro actions easier to manage
     - keep storage updates consistent

4. `fix: normalize sony and roku app parsing`
   - Files:
     - `SonyBraviaRepository.kt`
     - `RokuRemoteRepository.kt`
   - Scope:
     - improve app list parsing consistency
     - handle malformed entries safely

5. `feat: add basic connection feedback for vidaa and vizio`
   - Files:
     - `VidaaRepository.kt`
     - `VizioRepository.kt`
   - Scope:
     - improve user-visible connection state
     - keep behavior aligned with other repositories

6. `test: add tv app model coverage`
   - Files:
     - `TvAppTest.kt`
   - Scope:
     - validate model defaults
     - validate app identity and display assumptions
