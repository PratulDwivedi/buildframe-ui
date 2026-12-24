# Pending (to-do only)

Last updated 2026-12-24. History is in `CHANGELOG.md`.

## Shared tenant-site kit (plan: `../buildframe-fleetsite/intent/2026-12-06-shared-site-kit/`)
- [ ] 0.27.0 (link policy) is written and tested, not yet tagged: independent review note, break pass on the grammar, then Pratul's go to tag and push (this repo is public).
- [x] S1 released as v0.28.0 (680c773), 2026-12-07.
- [x] S2 released as v0.29.0 (90555d2), 2026-12-07. Real Estate wrappers for S1 + S2 written and re-pinned locally, UNCOMMITTED: waits for his push (push B).
- [x] S3 released as v0.30.0 (dd839f6) and live in Real Estate (64a0996, push C), production check passed 2026-12-07.
- [x] S4 released as v0.31.0 (f33b31b), live in Real Estate (8e7ac33, push D). His Google sign-in on the demo tenant passed (2026-12-07).
- [x] S5 released as v0.32.0 (75973b8), live in Real Estate (b15298b, push E).
- [x] Kit closed 2026-12-07 (S6b test in Real Estate, S8 docs). S7 dropped: move a helper only when a second product needs it.
- [ ] Before Ecomm adopts: make `headers.tenant` optional in the identity (Ecomm has no tenant header).
- [ ] Products still holding their own copies after the kit exists: Ecomm (needs the proxy's all-paths `session` hook first), Sites, TripSetu, GenFashion (paused). Their own `PENDING.md` lines name the files.

## Phone-first and SEO audit (2026-12-24)
Order and detail: `../buildframe-fleetsite/intent/2026-12-24-mobile-seo-audit/plan.md`.
- [ ] `SectionList` links to the site's own paths use the router, not a full reload.
- [ ] Real Estate and Food move to the shared `tenant-site/share-card` and `json-ld` when each is next re-pinned; delete their own copies.
- [ ] Smaller copies of a picture on upload, with `srcset` helpers (waits for decision A); lazy pictures in drawn page html.
- [ ] Touch sizes: 44px for `Button`, `IconButton`, `Input`, `MenuItem`, filter chips and column arrows on `pointer-coarse`.
- [ ] `Popover` scrolls when taller than the screen; `SlideOver` footer keeps clear of the iPhone home bar.
- [ ] `PhotoList` caption on its own line on a phone; wide tables in rich text scroll inside their own box.
