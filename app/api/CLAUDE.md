# API routes — additional constraints

These apply to everything in app/api/ and below, on top of the
root CLAUDE.md.

- Every route must validate its input before touching lib/store.ts.
  A malformed request should never reach the store.
- New routes are read-only by default (GET) unless the task
  explicitly asks for a mutation. Ask before adding POST/PATCH/DELETE
  to a route that wasn't asked for.
