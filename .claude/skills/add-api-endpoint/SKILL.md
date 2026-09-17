---
name: add-api-endpoint
description: Add a new API route to PipelineFlow following house conventions. Use when asked to add a new endpoint or route.
---

When adding a new API route to this project:

1. Create the route under `app/api/<name>/route.ts`.
2. Only implement the HTTP methods actually requested — do not add
   unused GET/POST/PATCH/DELETE stubs.
3. Read from `lib/store.ts`; never bypass it or add a second data
   source.
4. Add a corresponding test in a `*.test.ts` file next to the code
   it tests, using Vitest (already configured in this project).
5. Every exported function needs a one-line comment directly above
   it describing what it returns and when it errors.
6. Do not modify any existing route while adding a new one, unless
   the task explicitly asks for it.

## Additional resources

- For the project's status/type conventions, see [reference.md](reference.md)
