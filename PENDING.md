# Pending (to-do only)

Last updated 2026-12-06. History is in `CHANGELOG.md`.

## Shared tenant-site kit (plan: `../buildframe-fleetsite/intent/2026-12-06-shared-site-kit/`)
- [ ] 0.27.0 (link policy) is written and tested, not yet tagged: independent review note, break pass on the grammar, then Pratul's go to tag and push (this repo is public).
- [x] S1 released as v0.28.0 (680c773), 2026-12-07.
- [x] S2 released as v0.29.0 (90555d2), 2026-12-07. Real Estate wrappers for S1 + S2 written and re-pinned locally, UNCOMMITTED: waits for his push (push B).
- [x] S3 released as v0.30.0 (dd839f6) and live in Real Estate (64a0996, push C), production check passed 2026-12-07.
- [x] S4 released as v0.31.0 (f33b31b), live in Real Estate (8e7ac33, push D). His Google sign-in on the demo tenant passed (2026-12-07).
- [x] S5 released as v0.32.0 (75973b8), live in Real Estate (b15298b, push E).
- [ ] Next: S6b (link policy wrapper test), S7 (may be dropped), S8 (close the kit).
- [ ] Later releases add `@buildframe/ui/tenant-site` (host and tenant resolution, files route, rate and Turnstile helpers, Google relay routes, proxy factory). Needs `server-only` as a dependency with a vitest alias, and a `"./tenant-site/*"` export entry. Steps S1 to S5 of the plan.
- [ ] Products still holding their own copies after the kit exists: Ecomm (needs the proxy's all-paths `session` hook first), Sites, TripSetu, GenFashion (paused). Their own `PENDING.md` lines name the files.
