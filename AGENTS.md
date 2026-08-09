# AGENTS.md

## Commands

- `npm run dev` — dev server on `:3000`, MSW mock API enabled.
- `npm test` (or `npx vitest run <file>`) — logic tests; node env, no jsdom.
- `npm run build` — `tsc --noEmit && vite build`.
- `npm run lint` — ESLint (flat config).
- `npm run generate:types` — regenerate API types from the OpenAPI spec.

## Critical: MSW runs only in dev

`src/main.tsx` starts the MSW worker only when `import.meta.env.DEV`. `npm run preview`
(production build) has **no mock API** — API calls fail and the app renders errors.
To test manually or via TestSprite, use `npm run dev`, never `preview`.

MSW is on by default (`VITE_DISABLE_MSW !== "true"`); set `VITE_DISABLE_MSW=true` to turn it off.

## Generated files — never edit by hand

- `src/shared/api/types/auctions.ts` — openapi-typescript output; regenerate from
  `docs/openapi.auctions.v0.json` via `npm run generate:types`.
- `public/mockServiceWorker.js` — MSW worker; regenerate with `npx msw init public` when bumping MSW.
- `dist/`, `src/shared/api/types/auctions.ts`, `public/mockServiceWorker.js` are ignored by ESLint.

## FSD architecture (`docs/architecture.md` is authoritative)

- Layers: `app → pages → features → entities → shared`; `src/mocks` sits outside the layers (dev-only mock backend).
- Imports point **only downward**; another slice is reachable only through its public API (`index.ts` barrel).
  Steiger enforces this (`npx steiger ./src`); `fsd/insignificant-slice` is off for `entities/` and `features/`.
- Per-slice segments: `api/`, `model/`, `ui/`.
- Conventions: components `*.component.tsx`, styles `*.module.css`, tests co-located `*.test.ts(x)`.

## Aliases (keep in sync in 3 places)

`@app @pages @widgets @features @entities @shared @mocks` — must match across `tsconfig.json`
`paths`, `vite.config.ts`, and `vitest.config.ts`.

## Import ordering (Prettier)

`@trivago/prettier-plugin-sort-imports` order: `react` → third-party → relative non-css → css.
Do not hand-sort imports; run `npx pretty-quick` / `npx prettier --write` instead.

## Stack notes

- React 18 — manual `useMemo`/`useCallback` memoization is intentional; React Compiler is **not** enabled.
- TanStack Router: list filters live in URL search params (`features/auction-filters/model/search-params.ts`).
- Vitest `environment: "node"` — pure logic only (mappers, schemas, mock logic, router); no component/jsdom rendering.

## Git / CI

- Pre-commit (husky) runs in order: `npx pretty-quick --staged` → `tsc --noEmit` → eslint on staged files → `npx steiger ./src`. Run all four before committing.
- Commit messages: Conventional Commits `<type>: description`
  (`feat|fix|docs|style|refactor|perf|test|chore|revert|ci|build`), enforced by `scripts/verify-commit-msg.cjs`.
- GitLab CI (`.gitlab-ci.yml`): lint job = eslint + prettier check + tsc; build job = `npm run build`.
  **Tests are not run in CI** — run `npm test` locally.
