# Pending (to-do only)

Last updated 2026-12-06. History is in `CHANGELOG.md`.

## Shared tenant-site kit (plan: `../buildframe-fleetsite/intent/2026-12-06-shared-site-kit/`)
- [ ] 0.27.0 (link policy) is written and tested, not yet tagged: independent review note, break pass on the grammar, then Pratul's go to tag and push (this repo is public).
- [x] S1 released as v0.28.0 (680c773), 2026-12-07.
- [x] S2 released as v0.29.0 (90555d2), 2026-12-07. Real Estate wrappers for S1 + S2 written and re-pinned locally, UNCOMMITTED: waits for his push (push B).
- [ ] S3 (0.30.0) written 2026-12-07, UNTAGGED: files route factory; his go to tag, then Real Estate wrapper + push C.
- [ ] Later releases add `@buildframe/ui/tenant-site` (host and tenant resolution, files route, rate and Turnstile helpers, Google relay routes, proxy factory). Needs `server-only` as a dependency with a vitest alias, and a `"./tenant-site/*"` export entry. Steps S1 to S5 of the plan.
- [ ] Products still holding their own copies after the kit exists: Ecomm (needs the proxy's all-paths `session` hook first), Sites, TripSetu, GenFashion (paused). Their own `PENDING.md` lines name the files.
