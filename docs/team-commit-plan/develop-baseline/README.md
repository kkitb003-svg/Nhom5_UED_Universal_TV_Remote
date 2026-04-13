# Develop Baseline

This folder describes the clean baseline that the team should use before starting new feature branches.

## Goal

`develop` should represent:
- the shared integration branch
- a stable starting point
- no student-specific feature branch work mixed into it directly

## Recommended Baseline Steps

1. Check that `main` and `develop` both point to the agreed stable commit.
2. Stop pushing directly to `main`.
3. Protect both branches in GitHub.
4. Set `develop` as the default branch during development.
5. Tag the shared starting point so everyone can reference the same baseline.

Example:

```powershell
git checkout develop
git pull origin develop
git tag -a baseline-team-start-2026-04-13 -m "Team development baseline"
git push origin baseline-team-start-2026-04-13
```

## What Not To Do

- Do not add fake snapshot folders to simulate contribution.
- Do not commit directly on `develop` for personal feature work.
- Do not merge `feature/...` into `main`.
- Do not use one giant commit to represent multiple days of work.

## What To Do Next

After the baseline is ready:
- each member opens their own plan folder
- each member creates a real feature branch from `develop`
- each member follows the planned commit sequence in their folder
