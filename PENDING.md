# Pending (to-do only)

Last updated 2026-12-06. History is in `CHANGELOG.md`.

## Shared tenant-site kit (plan: `../buildframe-fleetsite/intent/2026-12-06-shared-site-kit/`)
- [ ] 0.27.0 (link policy) is written and tested, not yet tagged: independent review note, break pass on the grammar, then Pratul's go to tag and push (this repo is public).
- [x] S1 released as v0.28.0 (680c773), 2026-12-07.
- [ ] S2 (0.29.0) written 2026-12-07, UNTAGGED: his go to commit, tag v0.29.0 and push (public); Real Estate then re-pins and swaps its copies for thin wrappers (push B, S1 plus S2).
- [ ] Later releases add `@buildframe/ui/tenant-site` (host and tenant resolution, files route, rate and Turnstile helpers, Google relay routes, proxy factory). Needs `server-only` as a dependency with a vitest alias, and a `"./tenant-site/*"` export entry. Steps S1 to S5 of the plan.
- [ ] Products still holding their own copies after the kit exists: Ecomm (needs the proxy's all-paths `session` hook first), Sites, TripSetu, GenFashion (paused). Their own `PENDING.md` lines name the files.
