# PipelineFlow API conventions

## Status values

Valid statuses are exactly: `backlog`, `todo`, `in_progress`, `done`
(see `lib/types.ts`, `STATUSES`). Never write or accept any other
value. There is currently no runtime validation enforcing this in
`lib/store.ts` — treat every new route that writes `status` as
responsible for checking it itself until that gap is fixed project-wide.

## Response shapes

- Success: return the created/updated resource directly, not wrapped
  in an envelope like `{ data: ... }`.
- Client error (bad input): `NextResponse.json({ error: "..." }, { status: 400 })`.
- Not found: `NextResponse.json({ error: "Not found" }, { status: 404 })`.

## Testing conventions

- Test files sit next to the code they test: `lib/rateLimit.ts` →
  `lib/rateLimit.test.ts`.
- Use `describe`/`it` from Vitest, already configured in
  `vitest.config.mts`.
- Run the full suite with `npm run test` before considering any task
  done.
