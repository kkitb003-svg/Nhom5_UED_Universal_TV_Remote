# Member 04 Plan: Samsung, LG, Android TV

Replace `student-d` with the real student name in the branch.

## Branch

```text
feature/samsung-lg-androidtv-student-d
```

## Main Ownership

- `app/src/main/java/com/ued/universaltvremote/network/SamsungRemoteRepository.kt`
- `app/src/main/java/com/ued/universaltvremote/network/LgWebOsRepository.kt`
- `app/src/main/java/com/ued/universaltvremote/network/AndroidTvRepository.kt`
- `app/src/main/java/com/ued/universaltvremote/network/AdbTcpShellClient.kt`
- `app/src/main/java/com/ued/universaltvremote/network/TvRepositoryFactory.kt`

## PR Split

PR 1:
- `fix: harden samsung websocket reconnect flow`
- `fix: normalize samsung key send failures`

PR 2:
- `feat: improve lg pairing and status messages`
- `fix: handle android tv adb shell timeout`

PR 3:
- `refactor: route android tv brands through shared helper`
- `fix: improve repository factory fallback after probe`

## Commit Details

1. `fix: harden samsung websocket reconnect flow`
   - Files:
     - `SamsungRemoteRepository.kt`
   - Scope:
     - improve reconnect behavior
     - keep connection state transitions explicit

2. `fix: normalize samsung key send failures`
   - Files:
     - `SamsungRemoteRepository.kt`
   - Scope:
     - handle failed key sends consistently
     - surface a cleaner error path

3. `feat: improve lg pairing and status messages`
   - Files:
     - `LgWebOsRepository.kt`
   - Scope:
     - clarify pairing state
     - improve connection status reporting

4. `fix: handle android tv adb shell timeout`
   - Files:
     - `AndroidTvRepository.kt`
     - `AdbTcpShellClient.kt`
   - Scope:
     - avoid hanging on failed shell commands
     - close timed-out sessions safely

5. `refactor: route android tv brands through shared helper`
   - Files:
     - `AndroidTvRepository.kt`
     - `TvRepositoryFactory.kt`
   - Scope:
     - simplify Android TV brand mapping
     - keep behavior unchanged in this commit

6. `fix: improve repository factory fallback after probe`
   - Files:
     - `TvRepositoryFactory.kt`
     - `MainViewModel.kt`
   - Scope:
     - make fallback choice more predictable
     - keep the probe-to-repository handoff stable
