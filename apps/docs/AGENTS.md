# Kratos docs

This app runs on [vinext](https://vinext.dev) (Vite) and deploys as the
Cloudflare Worker `kratos-docs` at `kratos.nandan.fyi`.

- `pnpm generate:previews && vite build` — `generate:previews` regenerates
  `components/generated/registry-previews.tsx` from `packages/*/registry.json`
  and must stay in `build`, `dev` and `deploy`.
- `pnpm registry:build` (repository root) generates the static registry JSON
  under `public/r/`; those URLs (`/r/<codename>/<item>.json`) must stay.
- Worker config: `cloudflare.config.ts`; build config: `vite.config.ts`
  (`staticAssetsAdapter()` serves prerendered pages from static assets).
- `pnpm types:check` runs `vinext typegen && tsc --noEmit`.
