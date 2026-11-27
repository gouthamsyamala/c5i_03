# Release Notes

Client-facing summary of what each release of the Issue Tracker delivers.
Newest release first. Each entry records the code version it was cut from
so the next release can be measured against it.

<!-- Maintained by the `update-Release-Notes` skill. The "Baseline commit"
     on the latest entry is the reference point the skill diffs the next
     release against — keep it accurate. -->

---

## v0.1.0 — 2026-11-27

**Baseline commit:** `98fecfc`

First release of the Issue Tracker — a lightweight kanban board for
tracking work across four columns.

**What you can do**

- **Organize work in four stages:** Backlog, Todo, In Progress, and Done.
- **Add issues** with a title straight from the board.
- **Move issues between stages** by dragging a card, or by picking a new
  stage from the dropdown on the card.
- **Reorder issues within a stage** by dragging them up or down; the order
  you set is preserved.

**Good to know**

- Data is held in memory for this early release, so the board resets to its
  starting issues whenever the server restarts. Persistent storage is
  planned for a future release.
