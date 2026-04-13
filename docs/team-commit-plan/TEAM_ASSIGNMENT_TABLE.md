# Team Assignment Table

This table assigns the current repository work to 5 members:
- Huong
- Khoi
- Duyen
- Diem
- Kiet

Important:
- Branch names use lowercase ASCII only.
- Commit messages stay in English to match the project rules.
- The tables below are execution plans for real Git work, not a replacement for actual commits and Pull Requests.

## 1. Branch Table

| Member | Main Scope | Branch |
| --- | --- | --- |
| Huong | Device scan, probe, manual address | `feature/device-scan-huong` |
| Khoi | Remote UI, touchpad, settings, session | `feature/remote-ui-khoi` |
| Duyen | Cast and mirror | `feature/cast-mirror-duyen` |
| Diem | Samsung, LG, Android TV protocols | `feature/samsung-lg-androidtv-diem` |
| Kiet | Apps, macro, Sony, Roku, Vidaa, Vizio | `feature/apps-macro-multibrand-kiet` |

## 2. Huong

| Commit | Commit Message | Main Files |
| --- | --- | --- |
| 1 | `feat: improve scan sheet loading and empty states` | `app/src/main/java/com/ued/universaltvremote/ui/ScanScreen.kt` |
| 2 | `fix: validate manual tv address before connect` | `app/src/main/java/com/ued/universaltvremote/ui/ScanScreen.kt`, `app/src/main/java/com/ued/universaltvremote/util/ManualTvAddressParser.kt` |
| 3 | `feat: enrich detected device details after probe` | `app/src/main/java/com/ued/universaltvremote/network/TvDeviceProbe.kt`, `app/src/main/java/com/ued/universaltvremote/model/Models.kt` |
| 4 | `fix: prevent duplicate devices in repeated scans` | `app/src/main/java/com/ued/universaltvremote/network/TvDiscoveryService.kt`, `app/src/main/java/com/ued/universaltvremote/viewmodel/MainViewModel.kt` |
| 5 | `test: add manual address parser coverage` | `app/src/test/java/com/ued/universaltvremote/util/ManualTvAddressParserTest.kt` |
| 6 | `test: add device probe edge case coverage` | `app/src/test/java/com/ued/universaltvremote/network/TvDeviceProbeTest.kt` |

## 3. Khoi

| Commit | Commit Message | Main Files |
| --- | --- | --- |
| 1 | `feat: add remote header with current device summary` | `app/src/main/java/com/ued/universaltvremote/ui/RemoteScreen.kt`, `app/src/main/java/com/ued/universaltvremote/ui/NotConnectedPlaceholder.kt` |
| 2 | `fix: disable remote controls while disconnected` | `app/src/main/java/com/ued/universaltvremote/ui/RemoteScreen.kt`, `app/src/main/java/com/ued/universaltvremote/ui/TouchpadScreen.kt` |
| 3 | `feat: improve touchpad gesture feedback` | `app/src/main/java/com/ued/universaltvremote/ui/TouchpadScreen.kt` |
| 4 | `refactor: split remote screen action sections` | `app/src/main/java/com/ued/universaltvremote/ui/RemoteScreen.kt` |
| 5 | `fix: persist recent device session state` | `app/src/main/java/com/ued/universaltvremote/data/SessionManager.kt`, `app/src/main/java/com/ued/universaltvremote/viewmodel/MainViewModel.kt` |
| 6 | `fix: improve settings actions for saved devices` | `app/src/main/java/com/ued/universaltvremote/ui/SettingsScreen.kt`, `app/src/main/java/com/ued/universaltvremote/data/SessionManager.kt` |

## 4. Duyen

| Commit | Commit Message | Main Files |
| --- | --- | --- |
| 1 | `feat: improve cast screen selection flow` | `app/src/main/java/com/ued/universaltvremote/ui/CastScreen.kt` |
| 2 | `fix: surface local media server startup errors` | `app/src/main/java/com/ued/universaltvremote/ui/CastScreen.kt`, `app/src/main/java/com/ued/universaltvremote/network/LocalMediaServer.kt` |
| 3 | `feat: add mirror session status panel` | `app/src/main/java/com/ued/universaltvremote/ui/MirrorScreen.kt` |
| 4 | `fix: stop mirror service cleanly on session end` | `app/src/main/java/com/ued/universaltvremote/ui/MirrorScreen.kt`, `app/src/main/java/com/ued/universaltvremote/network/ScreenMirrorService.kt`, `app/src/main/java/com/ued/universaltvremote/network/ScreenMirrorServer.kt` |
| 5 | `refactor: extract shared stream status handling` | `app/src/main/java/com/ued/universaltvremote/ui/CastScreen.kt`, `app/src/main/java/com/ued/universaltvremote/ui/MirrorScreen.kt` |
| 6 | `fix: validate local host address before starting stream` | `app/src/main/java/com/ued/universaltvremote/network/LocalMediaServer.kt`, `app/src/main/java/com/ued/universaltvremote/network/ScreenMirrorServer.kt` |

## 5. Diem

| Commit | Commit Message | Main Files |
| --- | --- | --- |
| 1 | `fix: harden samsung websocket reconnect flow` | `app/src/main/java/com/ued/universaltvremote/network/SamsungRemoteRepository.kt` |
| 2 | `fix: normalize samsung key send failures` | `app/src/main/java/com/ued/universaltvremote/network/SamsungRemoteRepository.kt` |
| 3 | `feat: improve lg pairing and status messages` | `app/src/main/java/com/ued/universaltvremote/network/LgWebOsRepository.kt` |
| 4 | `fix: handle android tv adb shell timeout` | `app/src/main/java/com/ued/universaltvremote/network/AndroidTvRepository.kt`, `app/src/main/java/com/ued/universaltvremote/network/AdbTcpShellClient.kt` |
| 5 | `refactor: route android tv brands through shared helper` | `app/src/main/java/com/ued/universaltvremote/network/AndroidTvRepository.kt`, `app/src/main/java/com/ued/universaltvremote/network/TvRepositoryFactory.kt` |
| 6 | `fix: improve repository factory fallback after probe` | `app/src/main/java/com/ued/universaltvremote/network/TvRepositoryFactory.kt`, `app/src/main/java/com/ued/universaltvremote/viewmodel/MainViewModel.kt` |

## 6. Kiet

| Commit | Commit Message | Main Files |
| --- | --- | --- |
| 1 | `feat: improve installed apps loading and grouping` | `app/src/main/java/com/ued/universaltvremote/ui/AppsScreen.kt`, `app/src/main/java/com/ued/universaltvremote/viewmodel/MainViewModel.kt` |
| 2 | `fix: prevent invalid app launch requests` | `app/src/main/java/com/ued/universaltvremote/ui/AppsScreen.kt`, `app/src/main/java/com/ued/universaltvremote/viewmodel/MainViewModel.kt` |
| 3 | `feat: improve macro create and delete flow` | `app/src/main/java/com/ued/universaltvremote/ui/MacroScreen.kt`, `app/src/main/java/com/ued/universaltvremote/data/MacroManager.kt` |
| 4 | `fix: normalize sony and roku app parsing` | `app/src/main/java/com/ued/universaltvremote/network/SonyBraviaRepository.kt`, `app/src/main/java/com/ued/universaltvremote/network/RokuRemoteRepository.kt` |
| 5 | `feat: add basic connection feedback for vidaa and vizio` | `app/src/main/java/com/ued/universaltvremote/network/VidaaRepository.kt`, `app/src/main/java/com/ued/universaltvremote/network/VizioRepository.kt` |
| 6 | `test: add tv app model coverage` | `app/src/test/java/com/ued/universaltvremote/model/TvAppTest.kt` |

## 7. Shared File Warning

These files are shared integration points:
- `app/src/main/java/com/ued/universaltvremote/viewmodel/MainViewModel.kt`
- `app/src/main/java/com/ued/universaltvremote/MainActivity.kt`
- `app/src/main/java/com/ued/universaltvremote/model/Models.kt`
- `app/src/main/AndroidManifest.xml`

If a commit touches a shared file:
- keep the commit focused
- mention it clearly in the Pull Request
- ask for one extra reviewer

## 8. Suggested Review Rotation

| Author | Reviewer |
| --- | --- |
| Huong | Khoi |
| Khoi | Duyen |
| Duyen | Diem |
| Diem | Kiet |
| Kiet | Huong |
