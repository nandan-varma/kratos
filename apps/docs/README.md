# Kratos docs

Docs site for the Kratos self-hosted shadcn registries, running on
[vinext](https://vinext.dev) as the Cloudflare Worker `kratos-docs` at
`kratos.nandan.fyi`.

- `/r/<codename>/<item>.json` registry endpoints are static files generated
  into `public/r/` by `pnpm registry:build` in the registry packages
  (`packages/<codename>/registry.json`).
- `app/docs/[[...slug]]/page.tsx` renders the registry catalog and live
  previews; registry manifests and sources are inlined at build time.

## Develop

```bash
pnpm install
pnpm dev
```

From the repository root, `pnpm build` runs `registry:build` for every package
and then builds this app.

## Deploy

```bash
pnpm generate:previews && cf deploy
```

Run from `apps/docs` (or `pnpm deploy`) after `registry:build` has produced
`public/r/`.
