---
name: publish
description: Release a new version of Review Handoff. Use when the user asks to publish, release or ship the extension.
---

# Publish a release

The user uploads releases by hand on the Marketplace website. Your job: build the `.vsix`, record the release, and hand over the upload steps.

1. **Pick the version.** Read the commits since the last `v*` tag (`git log $(git describe --tags --abbrev=0)..HEAD --oneline`). Bump `version` in `package.json`: patch for fixes, minor for new features, unless the user names a version. Done when the new version is higher than the last tag.
2. **Update `CHANGELOG.md`.** Add a section for the new version at the top: one short line per user-visible change, written for users. Done when every user-visible commit since the last tag has a line.
3. **Build.** Run `npx @vscode/vsce package -o ~/Downloads/review-handoff-<version>.vsix`. Done when the command prints `DONE` and the file exists.
4. **Record it.** Commit `package.json` and `CHANGELOG.md` as `Release v<version>`, tag `v<version>`, then `git push origin main v<version>`.
5. **Hand over.** Reply with only this, filled in:

   > `review-handoff-<version>.vsix` is in Downloads.
   > 1. Open https://marketplace.visualstudio.com/manage/publishers/mohamedmagdy
   > 2. Click **⋮** next to Review Handoff → **Update** → pick the file → **Upload**.
   > 3. Wait for "Verifying…" to change to `<version>` (about 5–10 minutes).
