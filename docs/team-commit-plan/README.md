# Team Commit Plan

This directory helps the team organize real work before creating real Git branches.

Important:
- These files are not evidence of contribution by themselves.
- Every item here must still be implemented through real commits, real Pull Requests, and real reviews.
- Replace placeholder student names with the real names used in the required branch format.

## Folder Layout

- `develop-baseline/`
  - the clean starting point for team work
- `member-01-device-scan/`
  - scan, probe, and manual address work
- `member-02-remote-ui/`
  - remote UI, touchpad, settings, and device session work
- `member-03-cast-mirror/`
  - cast and mirror flows
- `member-04-samsung-lg-androidtv/`
  - Samsung, LG, and Android TV protocol work
- `member-05-apps-macro-multibrand/`
  - apps, macros, and extra TV brands

## How To Use This Plan

1. Read `develop-baseline/README.md`.
2. Assign each student one member folder.
3. Replace placeholder branch names with real student names.
4. Create the actual feature branch from `develop`.
5. Follow the planned commits in order.
6. Open Pull Requests into `develop`.
7. Get at least one different teammate to approve and merge.

## Shared File Rule

The following files are shared integration points:
- `app/src/main/java/com/ued/universaltvremote/MainActivity.kt`
- `app/src/main/java/com/ued/universaltvremote/viewmodel/MainViewModel.kt`
- `app/src/main/java/com/ued/universaltvremote/model/Models.kt`
- `app/src/main/AndroidManifest.xml`

If a planned task touches a shared file:
- keep the commit focused
- mention it clearly in the Pull Request
- ask for an extra reviewer
