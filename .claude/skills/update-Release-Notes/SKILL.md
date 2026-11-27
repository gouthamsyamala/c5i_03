---
name: update-Release-Notes
description: Refresh README.md and the client-facing RELEASE_NOTES.md for a target directory, then version-tag the release. Diffs the code against the last released version, updates the README to match current behavior, writes end-client-ready release notes in business language, records the code version, and asks the user to verify before anything is written. Use when asked to cut a release, update release notes, or refresh docs after changes. Target directory is passed as $ARGUMENTS; with no argument it runs against the whole repository.
---

# Update Release Notes

Produce an accurate README and a client-shareable release-notes entry for a
set of changes, tie the entry to a concrete code version, and **never write
the files until the user has verified the draft.**

## Target directory

- The target directory is **`$ARGUMENTS`**.
- If `$ARGUMENTS` is empty, the target is the **entire repository** (the repo
  root), and "within the target" below means every tracked file.
- Resolve the target to a real path before doing anything else. If the path
  does not exist, stop and tell the user.

## Procedure

Work through these in order. Do not skip ahead to writing files — step 7 is a
hard gate.

### 1. Inspect the target
Read the files under the target directory, **including every `CLAUDE.md`**
(the repo-root one and any nested ones inside the target). Honor the rules you
find there while running this skill. Build an understanding of what the code in
the target currently does.

### 2. Locate the existing docs
Find the existing `README.md` and release notes. They may not be where you
expect:
- Release notes may be `RELEASE_NOTES.md`, `CHANGELOG.md`, `HISTORY.md`, or
  similar — search the repo root and the target directory. Check `git ls-files`
  for the real location rather than assuming.
- If no release-notes file exists at all, this is the **first** release: treat
  the whole target as new, and create the file at the repo root as
  `RELEASE_NOTES.md`.

### 3. Read the previous version and its baseline
The latest entry in the existing release notes is the source of truth for
versioning. Read:
- the **latest version number** (e.g. `v0.1.0`), and
- its recorded **baseline commit** (the `Baseline commit:` reference on that
  entry). This is the point the previous release was cut from.

If the latest entry has no baseline commit, fall back to the matching git tag
(`git tag -l`); if there is none, ask the user which commit the last release
corresponds to rather than guessing.

### 4. Identify what changed since the previous version
Compute the changes between the previous baseline and now, scoped to the
target directory:
- Committed changes: `git log <baseline>..HEAD -- <target>` and
  `git diff <baseline>..HEAD -- <target>`.
- Uncommitted changes: `git status` and `git diff -- <target>` (and read the
  current files) so work-in-progress is not missed.

Summarize the real, user-visible changes — not every line touched. Ignore
pure refactors, test-only changes, and formatting unless they change behavior.

### 5. Update the README
Edit `README.md` so it matches the target's **current** behavior: commands,
endpoints, setup steps, and features. Only change what the diff actually
affected; do not rewrite sections that are still correct, and do not invent
capabilities the code does not have.

### 6. Draft the release-notes entry (business language)
Write a **new** entry for the release, newest-first, that an end client can
read without seeing the code:
- Lead with outcomes and capabilities ("You can now…"), not implementation
  details, file names, or function names.
- Group into short, skimmable sections (e.g. *New*, *Improved*, *Fixed*,
  *Good to know*). Omit empty sections.
- Propose a version number by semantic-versioning the change (major = breaking,
  minor = new capability, patch = fix) off the previous version. State the bump
  and why.
- Date the entry with today's date.

### 7. Tag the code version against the entry
Record the exact code the release is cut from so the next run can diff against
it:
- Put `**Baseline commit:** \`<short-sha>\`` (current `HEAD`) on the new entry.
- Offer to create an annotated git tag `vX.Y.Z` on that commit. **Creating the
  tag is a mutation — ask first**, and only create it after the user approves
  the notes in step 8.

### 8. Verify with the user before writing — REQUIRED
Show the user the full proposed release-notes entry and a summary of the README
changes **in your message**, and ask them to verify. **Do not write
`RELEASE_NOTES.md`, do not save the README edits, and do not create any git
tag until the user explicitly approves.** If they request changes, revise and
show again. Only on approval do you write the files (and, if they accepted,
create the tag).

## Guardrails
- Business language in the release notes; technical accuracy in the README.
- Never fabricate changes, versions, or dates. If you cannot determine the
  previous version or baseline, ask — do not guess.
- Keep each release-notes entry self-contained and additive; never rewrite or
  delete past entries.
