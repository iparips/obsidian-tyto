# Release Process

Always release from `main`, after merging the feature PR. Tags must point at commits on main, not feature branches.

## 1. Merge and Checkout Main

```bash
git checkout main && git pull
```

## 2. Verify and Build

```bash
bun run verify
```

This typechecks, runs the suite, lints, formats, then bundles main.js.

`bun run build` is the bundle alone, minified.
The community directory's scan calls it to rebuild from source and compare
against the released main.js, so it must stay the bundle and nothing else, and
what it produces must be what the release carries.

`verify` bundles through `build:dev`, which is the same bundle unminified. A
release therefore runs `build` in CI rather than taking the bundle a local
`verify` left behind.

## 3. Bump the Version

Pick the command matching the change:

```bash
bun run version:patch   # bug fixes (0.1.0 -> 0.1.1)
bun run version:minor   # new features (0.1.0 -> 0.2.0)
bun run version:major   # breaking changes (0.1.0 -> 1.0.0)
```

This updates package.json, manifest.json, and versions.json, then commits and tags.

It then opens a Claude session that writes the release notes to
docs/release-notes/<version>.md, from every commit since the last released tag.
Read them, correct anything a user would misread, and commit them on their own:

```bash
git add docs/release-notes/0.2.0.md && git commit -m "Write the 0.2.0 release notes"
```

If the session fails, the bump and the tag still stand. Write the notes by hand
into the same file, in the shape the previous release's notes take.

## 4. Push to GitHub

```bash
git push origin main --tags
```

## 5. Publish the Release

The release body is the notes file from step 3, never GitHub's generated
notes: those list pull requests, and most changes land on main without one.

```bash
gh release create 0.2.0 --title "v0.2.0" --notes-file docs/release-notes/0.2.0.md --verify-tag
```

Publishing it triggers .github/workflows/build.yml, which rebuilds from a clean
checkout and attaches main.js, manifest.json and styles.css, attested with
GitHub's build provenance. Nothing is uploaded by hand.

The run fails if manifest.json disagrees with the tag, since a release the
directory cannot resolve is worse than no release.

A release whose event started no build, such as one created before the
trigger moved to published, gets its assets from a manual run:

```bash
gh workflow run build.yml -f tag=0.2.0
```

## 6. Check the Assets Landed

```bash
gh attestation verify main.js --repo iparips/obsidian-tyto
```

Three assets on the release, each attested.

## Version History

See GitHub Releases for the full changelog.
