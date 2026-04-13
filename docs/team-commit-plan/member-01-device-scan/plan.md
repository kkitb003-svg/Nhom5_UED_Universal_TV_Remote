# Member 01 Plan: Device Scan

Replace `student-a` with the real student name in the branch.

## Branch

```text
feature/device-scan-student-a
```

## Main Ownership

- `app/src/main/java/com/ued/universaltvremote/ui/ScanScreen.kt`
- `app/src/main/java/com/ued/universaltvremote/network/TvDiscoveryService.kt`
- `app/src/main/java/com/ued/universaltvremote/network/TvDeviceProbe.kt`
- `app/src/main/java/com/ued/universaltvremote/util/ManualTvAddressParser.kt`
- `app/src/test/java/com/ued/universaltvremote/network/TvDeviceProbeTest.kt`
- `app/src/test/java/com/ued/universaltvremote/util/ManualTvAddressParserTest.kt`

## PR Split

PR 1:
- `feat: improve scan sheet loading and empty states`
- `fix: validate manual tv address before connect`

PR 2:
- `feat: enrich detected device details after probe`
- `fix: prevent duplicate devices in repeated scans`

PR 3:
- `test: add manual address parser coverage`
- `test: add device probe edge case coverage`

## Commit Details

1. `feat: improve scan sheet loading and empty states`
   - Files:
     - `ScanScreen.kt`
   - Scope:
     - show clearer loading state
     - show better empty state when nothing is found
     - keep this commit UI-only

2. `fix: validate manual tv address before connect`
   - Files:
     - `ScanScreen.kt`
     - `ManualTvAddressParser.kt`
   - Scope:
     - reject invalid address formats early
     - surface a user-friendly message before connect

3. `feat: enrich detected device details after probe`
   - Files:
     - `TvDeviceProbe.kt`
     - `Models.kt`
   - Scope:
     - improve brand and port resolution
     - keep probing logic isolated from UI

4. `fix: prevent duplicate devices in repeated scans`
   - Files:
     - `TvDiscoveryService.kt`
     - `MainViewModel.kt`
   - Scope:
     - deduplicate repeated scan results
     - keep merge behavior deterministic

5. `test: add manual address parser coverage`
   - Files:
     - `ManualTvAddressParserTest.kt`
   - Scope:
     - valid IPv4 input
     - invalid host input
     - explicit port parsing

6. `test: add device probe edge case coverage`
   - Files:
     - `TvDeviceProbeTest.kt`
   - Scope:
     - unknown brand cases
     - port fallback behavior
     - malformed response handling
