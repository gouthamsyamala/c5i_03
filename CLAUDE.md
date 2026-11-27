# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Next.js dev server at http://localhost:3000
npm run build      # production build
npm run typecheck  # tsc --noEmit (no emit; type-check only)
npm run test       # full Vitest suite (what the Stop hook runs)
```

Run a single test file: `npx vitest run lib/rateLimit.test.ts`
(the README shows a `bun` setup, but scripts run fine under `npm`).

## Architecture

A single-page kanban issue tracker: Next.js App Router (React 19) frontend
over a set of route handlers backed by one in-memory store.

**Data layer — `lib/store.ts`.** A single `IssueStore` instance is the
*only* data source; there is no database. It is cached on `globalThis`
so it survives dev hot-reloads, and it is seeded on construction, so
**all data resets on server restart**. Every route handler must go
through `store` — never introduce a second data source or bypass it.

**The status enum is the spine of the app.** `Status` and `STATUSES`
in `lib/types.ts` define exactly four columns: `backlog`, `todo`,
`in_progress`, `done`. These strings are used as column keys, API path
segments (`/api/columns/:status/reorder`), and drag-drop container ids.
The store does **not** validate `status` at runtime, so any route that
writes `status` is responsible for validating it itself.

**API routes — `app/api/`.** Thin handlers that validate input, call
`store`, and return the resource directly (no `{ data: ... }` envelope).
Errors are `{ error: "..." }` with 400 (bad input) / 404 (not found).
Note these handlers run on Next 15, where `params` is a `Promise` and
must be awaited. See the per-directory `app/api/CLAUDE.md` for extra
constraints that apply there.

**Frontend — `components/Board.tsx`** (plus `Column`, `IssueCard`).
`Board` holds all issue state and does **optimistic updates**: it mutates
local state first, then fires the request. Drag-and-drop (`@dnd-kit`)
uses two different endpoints — `PATCH /api/issues/:id` for a status
change via the card's dropdown, and `PUT /api/columns/:status/reorder`
(sends the full `orderedIds` array) on drag end.

## Conventions enforced by tooling

These are not optional style notes — they are actively enforced:

- **Stop hook** (`.claude/hooks/verify-before-stop.sh`, wired in
  `.claude/settings.json`) blocks finishing a turn unless (1) `npm run
  test` passes and (2) every `export function` added/changed this session
  has a one-line `//` comment directly above it. Write that comment when
  you add or modify an exported function.
- **Tests sit next to their source**: `lib/rateLimit.ts` →
  `lib/rateLimit.test.ts`, using Vitest `describe`/`it`.
- **Adding an API route**: use the `add-api-endpoint` skill. Key rules:
  implement only the HTTP methods asked for (no unused stubs), don't
  modify existing routes, and treat new routes as read-only (GET) unless
  a mutation was explicitly requested.

## A note on naming

The project is `issue-tracker-basic` in `package.json` and "Issue
Tracker" in the README, but internal docs and the `add-api-endpoint`
skill call it **"PipelineFlow"** — same project, don't let the mismatch
confuse you.
