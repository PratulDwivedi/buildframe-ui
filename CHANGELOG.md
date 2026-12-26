# Changelog

## 0.73.0 (2026-12-26)

- **`useKeepTyped`:** a second button with its own `formAction`, such as Delete, runs its own action; it ran the save.

## 0.72.0 (2026-12-26)

- **`FormRefusal`** (new): why a save was refused, brought into view on a phone when Save is far below it. Takes several action states and shows the newest answer.

## 0.71.0 (2026-12-26)

- **`useKeepTyped`** (new): a form keeps what was typed, ticks included, when its save is refused; React emptied it. A good save empties it as before.

## 0.70.0 (2026-12-26)

- **`Board` under a finger:** the drag handle and the Move menu take a 44px touch; they look the same. They stay on top when a card's link covers the whole card.
- **`Board`:** no more "hydrated but some attributes didn't match" on a hard load.
- **`HtmlEditor` under a finger:** the text is 16px, so an iPhone no longer zooms in.

## 0.69.0 (2026-12-26)

- **`DataTable` on a phone:** search, Filters and the "⋯" menu share one row, so a list starts higher. Saved views and Display come with the opened filters.

## 0.68.0 (2026-12-26)

- **`AppShell` takes `phoneTabs`:** a bar at the bottom of a phone with up to four places and "Menu". A form's `BottomActions` takes its place.
- **`ContactButtons`:** an Indian landline with its area code gets a Call button (no WhatsApp).
- **`DataTable`:** `renderCard` is also told which columns the person shows.

## 0.67.0 (2026-12-26)

- **`BottomActions`** (new): a form's Cancel and Save. They stay in the page header on a computer; on a phone they sit in a bar at the bottom of the screen. Needs `AppShell`.

## 0.66.0 (2026-12-26)

- **`Tabs`, when the row does not fit:** the open tab is brought into view and the row fades at the side that has more. Tabs are 44px high under a finger.
- **`DataTable` on a phone:** a long value without spaces (a web address) breaks inside its half of the card; it ran over the next one.
- **Sign-in screens:** "Forgot password?" and the links under the form are a full finger high on a touch screen.

## 0.65.0 (2026-12-26)

- **`ContactButtons`:** also takes a number typed with spaces or its country code, from any country ("+44 ..."). A 10 digit Indian number works as before.
- **`dialDigits`** (new, in `/core`): a typed phone number as digits with the country code, or null.
- **`PeriodSwitch`:** easier to tap on a phone.

## 0.64.2 (2026-12-26)

- **`shareJpeg`:** a wide see-through logo is shown whole on white in a link card; it was cut at both sides.

## 0.64.1 (2026-12-25)

- **`ContactButtons`:** a server page that used it failed (it calls `buttonClass`, a client function). It is a client component now; nothing changes for those who use it.

## 0.64.0 (2026-12-25)

- **`Breadcrumbs`** (new, with `Crumb`): the trail above a public page and its structured data, from one list. Works in server components.
- **`shareJpeg`:** a tall or square photo is shown whole over a blurred copy of itself, no longer small on white. Logos are as before.
- **`ThemeOnMount`** (new): keeps a dark site dark on its "not found" page.

## 0.63.0 (2026-12-25)

- **`SiteTabBar`:** an item without `href` is a button (`onClick` opens a panel); `active` marks an item whatever the address; `name` for screen readers; the raised item can carry a count. Nothing changes for a bar that uses none of these.

## 0.62.0 (2026-12-25)

- **`SiteTabBar`** (new, with `SiteTab`): a public site's bar at the bottom of a phone, three to five links with an optional raised one in the middle.

## 0.61.0 (2026-12-25)

- **`ContactButtons`** (new): Call and WhatsApp for a person on a console list or page.
- **`WhatsAppIcon`** (new).
- **`PeriodBar` on a phone:** both dates share one row, with Apply under them.

## 0.60.0 (2026-12-25)

- **`tenant-site/pictures`** (new): `smallerPicture` for the `/files` route and `shareJpeg` for the `/share` route, so a product no longer keeps its own. Only a product that imports it needs `sharp` (an optional peer).

## 0.59.0 (2026-12-25)

- **`SiteDrawer`** (new, with `DrawerRow`): a public site's phone menu as a drawer, with grouped rows, an optional light or dark switch and an optional button at the bottom.

## 0.58.0 (2026-12-25)

- **`/files` pictures stay 30 days in the browser** (was 1). Their names never repeat. A deleted picture may stay that long on a phone that saw it. PDFs and other files stay at 1 day, and the CDN is unchanged.

## 0.57.0 (2026-12-25)

- **`ListPager`** (new): previous and next links under a public list, one address per page. Works in server components.
- **`SearchFields`** (new, with `SEARCH_LIMITS`): the optional search title (70) and description (170) of anything with a public page.

## 0.56.0 (2026-12-24)

- **Consoles on a phone** (`pointer: coarse` only; a mouse sees no change): menu rows, the buttons that open and close the menu, account menu rows, editor tools, period buttons, filter chip crosses, "Clear search" and the column arrows are 40 to 44px.
- **`PhotoList`:** under 640px the caption has its own line below the picture and its buttons.

## 0.55.0 (2026-12-24)

- **Touch sizes:** under a finger (`pointer: coarse`) `Button`, `IconButton`, `Input` and the dropdown and date boxes are 44px high, their small sizes 40px, and menu items 44px. With a mouse nothing changes.
- **`bf-tap`** (new class in `theme.css`): the same for a text link that stands on its own.
- **`Popover` scrolls** when it is taller than the screen.
- **`SectionList` links** to the site's own pages open through the router, not with a full page load.
- **`sizePageHtml`** also puts a wide table in a box that scrolls sideways (`.bf-table-scroll` in `rich-text.css`).
- What changes in a product on upgrade: controls are a little taller on phones and tablets.

## 0.54.0 (2026-12-24)

- **Pictures at the size a screen needs:** new `SitePicture`, and `pictureSet`, `sizedPicture` and `sizePageHtml` in `/core`. They ask the product's own `/files` address for a copy (`?w=480`, 828, 1200, 1600 or 1920).
- **`createFilesRoute` takes `resize`,** which draws that copy the first time; the CDN keeps it. Nothing stored changes, and every picture already uploaded works. A product without `resize` serves the whole file, as before.
- `SectionList` pictures use it.

## 0.53.0 (2026-12-24)

- **`SlideOver` takes `width="drawer"`,** for a site's phone menu: it leaves a strip of the page in view, and a swipe to the right closes it.
- **Every `SlideOver` on a phone:** the close button is 44px under a finger, and the footer keeps clear of the iPhone home bar when the page reaches the screen's edges (`viewportFit: 'cover'`).

## 0.52.0 (2026-12-24)

- **New `tenant-site/share-card`:** `pageMetadata`, the whole head of one public page (title, description, canonical address, share card); `clipText`, one line cut at a word; `createShareImageRoute`, an uploaded picture as a 1200 by 630 JPEG, because an upload can pass the 600 KB WhatsApp takes. The product brings `sharp`.
- **`tenant-site/json-ld` gains** `businessJsonLd`, `serviceJsonLd`, `offersJsonLd`, `itemListJsonLd` and `absoluteUrl`. A price of 0 is left out.
- No change in what is drawn.

## 0.51.0 (2026-12-24)

- **`Field` marks its control when it has an error:** red border, `aria-invalid`, and the error's words are read out with it. Works for `Input`, `Textarea`, `Combobox` and the date and time fields; `Combobox` and the date fields take `aria-invalid` and `aria-describedby`.
- **New `useFocusInvalid` and `focusFirstInvalid`:** after a refused submit, the person is taken to the first wrong field on the page.
- **`TimeField` shows on its AM/PM button which half is on,** so it can be told even in a narrow box.
- **`MenuItem` opens the app's own pages through the router,** not with a full page load. Downloads, other sites and addresses with a query or hash stay plain links.
- What changes in a product on upgrade: fields with an error get a red border.

## 0.50.1 (2026-12-24)

- `RowsEditor` columns take `inputMode`, so a phone can show a number keyboard.
- No change in what is drawn.

## 0.50.0 (2026-12-24)

- **New in `@buildframe/ui/server`:** `createListExport` and `filteredList`, one list download for every product: who may, record it first, the screen's own rows and columns, at most 5,000.
- No change in what is drawn.

## 0.49.0 (2026-12-24)

- **New `tenant-site/json-ld`:** `jsonLdText`, `breadcrumbJsonLd` and `faqPageJsonLd`, the structured data a tenant's public site writes for search engines.
- No change in what is drawn.

## 0.48.1 (2026-12-24)

- **Fix:** a wide logo in `AppShell`'s sidebar lay over the name beside it. The logo's place is as wide as the logo now, and still a square at least. A square logo looks as before.

## 0.48.0 (2026-12-24)

- **`AppShell` menu items take `external`:** the item opens in a new tab, as `profileLinks` already could. For "View website" in a console's sidebar.

## 0.47.1 (2026-12-24)

- **Fix:** some component files (the section icons among them) wrote tags without importing `React`, so a product's test that drew one failed with "React is not defined". Every component file imports it now, and a test keeps it so.
- No change in what is drawn.

## 0.47.0 (2026-12-24)

- **`Board` reorders by menu:** Move up, Move down, Move to top and Move to bottom, so nobody has to drag to reorder (WCAG 2.5.7).
- **`Board` gains** `layout="stack"` (full width sections, all shown on a phone), `renderColumnHead`, `renderColumnFoot`, `column.total` for a partly loaded column, `readOnly`, and `onDragChange`.
- **`onMove` has a fourth argument, `atEnd`,** true when the end of a column was asked for, so a partly loaded column is saved right. A menu move now keeps focus on the card and is announced, and a long menu scrolls.
- **Fix:** `Avatar` shows initials when a server drawn picture had already failed before the page became interactive (it showed a broken image), and tries again when the picture changes.
- **Fix:** a `Popover` no longer jumps back to its first item when the page or the panel scrolls.
- Tests first. Not checked: the stacked layout and read only in a real browser.
- A product that uses `Board` sees new items in the Move menu; nothing else changes.

## 0.46.0 (2026-12-24)

- **`@buildframe/ui/sections`**: a page built from an ordered list of sections. `SectionList` draws them on the server (`cards`, `highlights`, `stats`, `price_cards`, `cta`, `text`); `SectionsEditor` adds, orders, hides, removes and edits them in a slide-over, and may sit inside the page's own form. A product adds its own types with a `SectionKind` (editor) and `custom` (drawing). `readSections`, `sectionErrors` and the limits are also in `core`. Link policy and picture upload come from the product.
- Tests written first. Tried on Fleetsite at desktop width; not checked at 400px or in dark mode.
- No change for a product that does not use it.

## 0.45.1 (2026-12-24)

- **Fix:** on a phone, a `Combobox` or `MultiCombobox` labelled by a form's own `<label>` (not the `label` prop) titled its sheet with the empty text, such as "None". The sheet now takes the field's label, without the required star.
- Test (1) written first.

## 0.45.0 (2026-12-19)

- **Dropdowns open as a bottom sheet on a phone.** `Combobox` and `MultiCombobox` under 640px draw their list the way the date picker does: a sheet from the bottom with the field's title, a Close button (Done for the pick-many list), its own search box and larger rows, over a dimmed page. The closed field is read only on a phone, so a tap never raises the keyboard; the sheet's search box does, only when tapped. A wide screen is unchanged (popover under the field). New internal `OptionSheet` and `usePhone` in `src/combobox/OptionSheet.tsx`.
- Tests (5) written first. Not checked in a real browser or on a real phone yet: the sheet at 400px, light and dark, with the keyboard up in the search box.

## 0.44.0 (2026-12-18)

- **`PeriodBar` uses the shared `DateField`.** Its From and To boxes drew the browser's own `<input type="date">`, so the period of every dashboard and analytics page looked unlike every other date. Both now draw `DateField`: typed or picked in the organisation's format (inside `DateFormatProvider`), still limited to the same range, and the address still carries plain `yyyy-mm-dd` in `from` and `to`, so no page or database function changes.
- Test (1) written with the change. Look at it in a browser in the first product that pins it (Food).

## 0.43.0 (2026-12-18)

- **The platform's machine-readable `code` now reaches a product's sign up form.** `createBf().call` keeps `code` on a failed result (`{ ok: false, error, status, code? }`), `signUpOrganisation` returns it, and the sign up route answers `{ ok: false, error, code }` for a platform refusal below 500. The first code is `existing_account` (`bf-signup` v16): the address already has a Buildframe account, so a form can offer "Sign in to add <product> to your account" instead of a dead end. A response without a code is unchanged, and server errors still become the plain "try again" sentence.
- Tests (2) written with the change. Nothing in a browser to check; the form wording is each product's.

## 0.42.0 (2026-12-18)

- **WhatsApp as a footer social network, opt-in.** `FooterForm` offers a WhatsApp row only when the product's policy is `linkPolicy({ businessContact: true })`; by default nothing changes and a WhatsApp address is still refused. The address must be the strict `https://wa.me/<number>` link (optionally `?text=`) of `hrefError`; `api.whatsapp.com`, `web.whatsapp.com`, `chat.whatsapp.com` and look-alike hosts stay refused. New exports `WHATSAPP_NETWORK` and `socialNetworks(businessContact)`; `socialUrlError`, `footerErrors` and `cleanFooter` take the policy.
- **Type change to note:** `SocialNetwork` now also includes `"whatsapp"`, so a product's own icon `switch` over it needs a `whatsapp` case or a `default`.
- Tests (5) written after the change, not before. The form's WhatsApp row in a browser is checked in ecomm, the first product to opt in.

## 0.41.0 (2026-12-18)

- **`DataTable` date filters use the shared date field.** A `date` filter and a `date-range` filter drew the browser's own `<input type="date">`, so a list's date box looked and behaved unlike every other date in the product. Both now draw `DateField`: the date is typed or picked in the organisation's format (put `DateFormatProvider` around the signed-in area; without one it reads dd/mm/yyyy in the device's zone), and the URL still carries plain `yyyy-mm-dd` in the same parameters, so no screen's filters, links or database function change.
- A box left half typed shows its message under the box and does not change the list until the date is complete; emptying a box removes its parameter.
- Tests first (4). The look at 400px and the picker's keyboard handling are checked in each product.

## 0.40.0 (2026-12-18)

- **`ConfirmDialog`** and **`useConfirm`**: the "are you sure" dialog, in place of `window.confirm`. A bottom sheet on a phone, a centred card on a desktop; Escape and a click outside cancel (not while pending), Tab stays inside, focus returns to where it was, a `tone="danger"` action starts on Cancel. `<ConfirmDialog open title message confirmLabel tone pending onConfirm onCancel />`, or `const { confirm, dialog } = useConfirm()` then `if (!(await confirm({ title, tone: "danger" }))) return;` and render `{dialog}`.
- Tests first (8). Behaviour in a real browser (focus, Escape, the phone sheet at 400px) is checked in the first product that adopts it.
- No change for a product that does not use it.

## 0.39.0 (2026-12-15)

- **`PlanCard`**: the dashboard card for a tenant's plan: the plan name, a status pill, the days left of a trial and one bar per limit the plan sets. Moved here because two products already carried their own copy; a third was the trigger. `<PlanCard usage={usage} meters={[{ key: "items", label: "Menu items" }, { key: "storage_mb", label: "Pictures and files", format: "size" }]} notes={...} />`. The product says which limits to show; `notes` replaces the line under the bars for `trial`, `suspended` or `active`. Absent when there is nothing to say.
- **Pure helpers** (also from `@buildframe/ui/core`): `planMeters`, `showPlanCard`, `trialDaysText`, `planNote`, `sizeLabel`, `storageRefusal` (why an upload was refused when the plan's storage is used up), `PLAN_STATUS`, types `PlanUsage`, `PlanMeterRow`, `PlanMeter`, `PlanNotes`. A limit of zero reads as full, a missing usage figure as none.
- Tests first (16). The bars' look at 400px and in dark mode is checked in each product.
- No change for a product that does not use it.

## 0.38.0 (2026-12-15)

- **Page style** on the Appearance screen: `AppearanceValue.style` (`"" | "warm" | "cool"`, blank keeps the product's own default), `PAGE_STYLES`, `isPageStyle`, type `PageStyle`, checked by `appearanceErrors`.
- **`<AppearanceForm pageStyles />`** shows a "Page style" choice (Warm or Cool); off unless the product asks, so no other product's screen changes.
- **`brandFromAppearance`** now also gives `neutrals: "warm"` for a warm style (and nothing otherwise), ready for `brandCss`.
- No change for a product that does not use it.

## 0.37.0 (2026-12-15)

- **`brandCss({ ..., neutrals: "warm" })`**: warm stone page, text and line colours (light and dark) in place of the platform's blue-grey, for a product whose design asks for them. Off unless asked; the brand and accent output is unchanged. `neutrals` alone (no brand colour) works.
- No change for a product that does not use it.

## 0.36.0 (2026-12-15)

- **`DomainsCard`**: the Settings card "Your own web address" (the address the site answers on, and a button to the account's Domains page), moved from Fleetsite and Foodsite, where the same code stood twice. `<DomainsCard address={host} />`; optional `url` for another Domains page.
- **`mayOpenDomains(scopes, productCode)`**: true when the person holds `<productCode>.domains:read`. **`DOMAINS_URL`** is the account's Domains page.
- No change for a product that does not use it.

## 0.35.0 (2026-12-10)

The parts a dashboard and a website analytics page share, moved from Real Estate and Fleetsite (the same code in both).

- **`PeriodBar`** (7, 30, 90 days or a range of the person's own; keeps the open tab), **`CountBars`** (share bars with whole numbers the Indian way), **`HeatMap`** (views by weekday and hour), all from `@buildframe/ui`.
- **`DayTrend`** from `@buildframe/ui/charts`: a per-day chart (rows keyed `day`) that reads days as "23 Nov".
- Pure helpers (also from `@buildframe/ui/core`): `PERIODS`, `parsePeriod`, `periodHref`, `dayIn`, `dayLong`, `rateText`, `tileText(figure, format, custom?)`, `heatGrid`, `hourText`, `WEEKDAYS`, types `Period` and `Figure`. A format other than "count" and "rate" (money, hours) goes to the product's own `custom` function, so no product's formats live here.
- Tests first, moved from the two products and extended (period limits of exactly 180 days, a repeated query value, rate base of 19 and 20, a day in a time zone, the busiest hour). The components are tested with the router mocked; the page behaviour in a browser is checked in each product.
- No change for a product that does not use it.

## 0.34.0 (2026-12-07)

- **`PhotoList`**: an ordered list of pictures (add several, move, caption, remove; the first is the cover). The product passes `upload(file)`, so where the file goes and who may send it stay in the product.
- **`prepareImage`**, `PHOTO_TYPES`, `PHOTO_MAX_BYTES`: shrinks a large phone photo in the browser before upload.
- Moved from a product. No change for a product that does not use it.

## 0.33.0 (2026-12-07)

- **`drawablePageHtml(html, links?)`** (from `core`): the draw-time check of a tenant's own page text, moved from Real Estate. With a `linkPolicy({ businessContact: true })` it also draws phone and WhatsApp links in the exact grammar of the policy; the default refuses them as before. It also accepts a picture addressed as the site's own `/files/<tenant>/<product>/<file>`.
- No change for a product that does not use it.

## 0.32.0 (2026-12-07)

Kit step S5: the front door of a tenant site, as a factory.

- **`tenant-site/proxy`** (for a product's `proxy.ts`): `createTenantProxy({ identity, openPaths, resolve, notFound, onResolveFault, devHint, isAdminPath, adminSession })`. In order: open paths pass untouched; the host is looked up; a resolver failure gets the product's fault answer; an unknown host 404 (noindex); a non-primary host 307 to the primary one (not in development); the identity's headers are stripped from the browser's request and set from the answer. A product that refreshes its session on every page passes `session` in place of `isAdminPath` and `adminSession`.
- The redirect target is built by setting the path on the primary origin, so a path that starts with two slashes cannot change the host.
- The matcher stays a literal in each product. A path it skips keeps the browser's own headers.
- No change for a product that does not use it.

## 0.31.0 (2026-12-07)

Kit step S4: staff Google sign-in on a tenant site, as three routes written once. All under `@buildframe/ui/tenant-site/<module>`.

- **`google-seal`**: `googleSeal(id)` gives `seal`, `open`, `bindingOf`, `STATE_SECONDS`, `TICKET_SECONDS`. The sealed `state` (to Google) and `ticket` (back from the relay) are AES-256-GCM, each under its own key, naming one host and expiring (ten minutes, one minute). The key label is derived: `<productCode>-google-<kind>`, so a product that adopts the kit keeps its exact keys and a sign-in started just before a deploy still completes.
- **`google-relay`**: `googleRelay(id)` gives the one relay host (`login<hostSuffix>`), `isGoogleRelay`, `relayOrigin`, `signInHost`, `isLocalHost`. Pure.
- **`google-routes`** (server only): `createGoogleRelayRoutes(id, deps)` returns `start`, `callback` and `finish`. The code is exchanged on the relay host and never passed on; a tenant's host gets only a ticket sealed for itself; finish checks the ticket's host and the browser's cookie, then that the person's OWN tenant is this tenant and the product's `mayEnter` agrees, and signs out and refuses otherwise. A production deployment refuses a state that names a local host. Collaborators (`google`, `getTenantRequest`, `resolveHost`, `lookupHost`, `createClient`, `callRpc`, `mayEnter`, `isGoogleError`, optional `landing`) are arguments, so a product's wrapper modules and test mocks stay in charge. `defaultLanding` keeps the landing inside /admin and out of the sign-in steps.
- No change for a product that does not use it. Tests first, ported from the routes they replace (56 new); 23 mutation checks on the security lines, all caught.

## 0.30.0 (2026-12-07)

Kit step S3: the public files route, as a factory.

- **`tenant-site/files-route`**: `createFilesRoute({ id, fileAllowed, lookupHost })` returns the `GET` handler of `/files/[...path]`. The host decides the tenant (through `fileAllowed`, so a tenant id in the address can never choose it); every refusal is the same plain 404; storage is not touched for a refused address; one simple range is passed on, anything else dropped; the answer headers (nosniff, a locked content security policy, content type checked against the extension) are the existing `answerHeaders`. Collaborators are arguments, so a product's own wrapper modules and test mocks stay in charge.
- **`tenant-site/allowed`** (server only): `fileAllowed` and `clearAllowedCache`, the one minute memory of the platform's `bf_fn_file_allowed` answer. A failed call throws and is never remembered.
- **One behaviour change, found by the break pass:** when storage cannot be reached (the fetch itself fails) the route now answers an uncached 503 with `Retry-After: 60`. Before, the error was uncaught and the visitor got a framework 500.
- Tests first (32 new, 10 mutation checks, one weak test strengthened: a missing file must answer an uncached 404).

## 0.29.0 (2026-12-07)

Kit step S2: how a tenant site finds its tenant, as shared code. All under `@buildframe/ui/tenant-site/<module>`.

- **`identity`**: the `TenantSiteIdentity` object a product writes once (product code, free host suffix, dev tenant variable, Google cookie name, the four request header names; none derived by a naming rule, so a product adopts without renaming anything), `isTenantLabel`, `tenantHeaderList`.
- **`host`**: `lookupHost(rawHost, devTenant, id)`: real host as is; `<code>.localhost` and bare localhost for development. Reads no environment.
- **`resolve`**: `createHostResolver({ rpc, params, map })` with the one minute cache and the fault rule (not found, status 404, is an answer and returns null; any other failure throws and is never cached), and `platformHostResolver(productCode)` for `bf_fn_resolve_host`.
- **`context`** (server only): `createTenantContext({ identity, createClient, transform })` returns `getTenantRequest` (reads the proxy's headers) and `tenantClient(publicKey)` (the anon client that carries the tenant key). The product passes its own supabase-js `createClient`, so this package still does not depend on supabase-js.
- **`convert`**: `withOwnFileAddresses`, `createOwnFileAddresses(productCode)`: storage addresses leave as `/files/...` on the visitor's own host.
- **`not-found-page`**: `tenantNotFoundHtml(host, devHint?)`, the self-contained page for an unknown address.
- No default sign up or cron paths and no product names live here. Tests are generic (`acme`, `example.test`); 9 mutation checks, 8 caught (the ninth is an equivalent change). Nothing existing changes.

## 0.28.0 (2026-12-07)

Kit step S1: the small helpers every public tenant site repeats, moved here from a product.

- **New subpath `@buildframe/ui/tenant-site/<module>`** (server only, imported by module, no barrel): `rate` (`underLimit`: `ok`, `over` or `unavailable`; the caller decides open or closed, the helper never does), `visitor` (`clientIp`, `visitorKey`: a one-way 16 character name, the address is never kept), `turnstile` (`verifyTurnstile`, `turnstileMessage`; fails closed in production when the secret is missing, passes locally with a warning; the visitor's refusal text is the `unavailableMessage` option, with a neutral default). `rate` and `turnstile` import `server-only`, which is now a dependency, so a client component that pulls them in fails the build.
- **`@buildframe/ui/core`** gains `GREETING_MAX`, `greetingError`, `whatsappUrl` (pure; the 10 digit Indian mobile rule and fixed `91` unchanged).
- **`@buildframe/ui/site`** gains `TurnstileWidget` (renders only when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set).
- Behaviour is the same as the product copies it replaces; no existing export changes. Tests first (18 new, 3 mutation checks caught, one weak test strengthened). `package-lock.json` also records the optional `recharts` peer that 0.2x had left out.

## 0.27.0 (2026-12-06)

One link policy per product, for a business number that is public by design.

- **New `linkPolicy({ businessContact })`** (`@buildframe/ui/site` and `core`): one object a product creates once and uses everywhere (the editors, its save action, its page's draw-time clean). It returns the bound `hrefError`, `menuErrors`, `footerErrors`, `cleanLinks` and `cleanFooter`, so a link the form accepted can never be silently dropped when the page is drawn, or the reverse. `DEFAULT_LINK_POLICY` is today's behaviour: no phone link, no WhatsApp address, same words. With `businessContact: true` a product accepts `tel:` (an optional +, then 8 to 15 ASCII digits) and `https://wa.me/<8 to 15 digits>` with an optional percent-encoded `?text=` of at most 300 characters. Everything else on wa.me or whatsapp.com (api, web, chat, channel, a catalogue path), parameters, extensions, spaces, look-alike digits and `javascript:`, `data:`, `sms:` stay refused. Social links never accept a phone or WhatsApp address, under any policy.
- **`MenuForm` and `FooterForm` take an optional `policy`** (default: `DEFAULT_LINK_POLICY`), so every existing screen is unchanged.
- **New `linkProps(href)`**: `target="_blank"` and `rel="noopener noreferrer"` for an https address, nothing for the rest.
- **New `src/site/link-vectors.json`**: one list of addresses each policy must accept or refuse, read by these tests and by a product's own database tests, so the TypeScript wall and the SQL wall cannot drift.
- The plain `hrefError`, `menuErrors`, `footerErrors`, `cleanLinks` and `cleanFooter` keep their signatures and behaviour; their new trailing `businessContact` parameter is for the policy object, products use the policy.
- **A stray argument never enables it:** only the boolean `true` turns business contact on (`["/a", tel].map(hrefError)` stays default). `WA_TEXT_MAX` is exported. The vectors file is reachable as `@buildframe/ui/site/link-vectors.json`; a reader skips keys that start with `_`.
- **What a product must still do** is written at the top of `src/site/link-policy.ts`: escape `href` in markup, never decode `?text=`, one policy object everywhere, a database check that matches the vectors, the operator's number shown only after an opt in, one source for the JSON-LD telephone, `linkProps` on anchors.
- **A stricter web address host, for every policy (a security tightening, found by the break pass).** A host is now ASCII letters, digits, dots and hyphens only, and a trailing dot no longer hides WhatsApp. Before, `https://wa.me./N`, `https://wa.me\N`, `https://wa%2eme/N`, `https://wa。me/N` and `https://whatsapp.com./send` were accepted as ordinary https links, and a browser sends all five to WhatsApp, so a number could be published under the default rule. They are refused now, with the same words as any other WhatsApp link where the host is recognised. A web address on an international domain is written in its ASCII (punycode) form. Real Estate's own page check (`hrefOk`) already refuses all of these, so nothing changes there; a product with links already stored in those forms would see them refused on the next save.
- Tests first (128 new). No change for a product that does not pass a policy, except the host rule above.

## 0.26.0 (2026-12-05)

A short list inside a bigger form is one shared component.

- **New `EditableCards`** (`@buildframe/ui`): one card per row with Open, Remove and, when asked, Move up and down and Copy, then a New button. The caller draws the card body and opens its own panel; the component only edits the list it is given, within `max`. Read only (`canWrite` false) leaves just Open. Moved from a product with no change in behaviour.
- Tests first.

## 0.25.2 (2026-12-05)

A form's error in a slide-over is always in sight.

- **`SlideOverForm` shows `error` in the footer, above Cancel and Save,** not at the bottom of the scrolling form. On a long form (a project with photos) the message was below the fold and the person had to scroll to learn why Save did nothing. No prop changes.
- Tests first.

## 0.25.1 (2026-12-04)

Two review leftovers on the sign up routes (`@buildframe/ui/server`).

- **A sign up waits up to 28 s, not 20 s.** `createBf().call` now waits 28 s when the body's `mode` is `new_tenant` (so `signUpOrganisation` and the public `/api/signup` route both get it); every other call still waits 20 s. `call(body, { timeoutMs })` sets a wait for one call. A sign up that creates the organisation and sends its mail slowly is no longer reported as failed while it goes through. 28 s stays under the 30 s a product's own sign up route is allowed.
- **No raw platform text reaches the visitor.** In `createSignupRoutes`, the platform's refusals with a status below 500 (for example "Signup is not open", "already has an account") are written for the visitor and keep their status and words. Anything else (the platform not reached, a server error, a database or configuration message) answers one plain sentence, "We could not finish this just now. Please try again in a minute.", and the real cause goes to `console.error`. The same for the resend route.
- Tests first. No change for a product that already catches these answers: the status codes are the same, only the text for 5xx and unreachable changes.

## 0.25.0 (2026-12-04)

Files on the customer's own address: no page, card, feed or mail shows the storage host.

- **New `makeFileUrls({ supabaseUrl, product? })`** in `@buildframe/ui/core` returns `fileUrl`, `fileAbsolute` and `fileHtml`. A stored storage address of this project (the shared public bucket) becomes `/files/<tenant id>/<product>/<file>` on the page's own host; `fileAbsolute` adds the page's origin for Open Graph and Twitter cards, structured data, feeds and mail; `fileHtml` rewrites `src` and `href` values inside stored page text and leaves plain text alone. Anything that is not such an address (another project, another bucket, another product folder, a query or fragment, a type the route does not serve, a look-alike host, a normalised path) is returned unchanged, and a rewritten address is left as it is, so every call is safe to repeat.
- **New for each product's `/files` route:** `parseFilePath`, `storageUrl`, `safeRange` and `answerHeaders`. Images and PDFs are served inline, Office and text files as a download, and `svg`, `html`, `js`, `xml`, `json` and anything unknown are refused, so script can never run on a customer's own domain. Every answer carries `nosniff` and a locked policy (a PDF without `sandbox`, which stops the browser's viewer); an image whose stored content type does not match its extension is refused.
- The package decides nothing about tenants. The route asks the platform whether the host may read the folder in the address before it calls `storageUrl`; this package only shapes addresses and headers.
- Tests first.

## 0.24.0 (2026-11-30)

- **New `makeDateFormatter`** (also in `@buildframe/ui/core`) and **`useDateFormat`:** `date`, `time` and `dateTime` in the organisation's formats and zone, for printed dates. A plain `yyyy-mm-dd` is never moved to another day.
- **The date and time fields take `error`:** the form's own complaint, shown at once and blocking the form.
- Tests first.

## 0.23.2 (2026-11-30)

- **Fix:** on phones about 390 to 414px wide, tablets and some desktop columns, `DateTimeField` cut off AM or PM. The two boxes now sit side by side only where each shows its whole value, and stack otherwise.
- **Fix:** in the phone sheet, previous and next month, the month and year boxes, Today and Clear are 44px targets.
- Measured in headless Chrome, touch and mouse, 320 to 1920px.

## 0.23.1 (2026-11-30)

- **Fix:** Tab goes from box to box on the date and time fields, no longer stopping on the calendar, clock and AM/PM buttons. From the keyboard, ArrowDown opens the picker.
- Tests first.

## 0.23.0 (2026-11-30)

Date and time fields that look and work the same in every browser.

- **New `DateField`, `TimeField` and `DateTimeField`:** type or pick; shown in the organisation's format; post and report the same strings as the native inputs (`yyyy-mm-dd`, `HH:mm`, `yyyy-mm-ddTHH:mm`) through `name` or `value` and `onChange`.
- **Typing:** `1/12`, `01122026`, `1 dec`; `1030`, `530p`. No year is this year. A time without AM or PM is on the 24 hour clock.
- **Picking:** a calendar (Monday first) and a quarter hour list, as a bottom sheet on a phone.
- **A half filled field blocks the form and says what is missing.**
- **New `DateFormatProvider`:** the formats and time zone once for a signed-in area.
- `parseDate`, `parseTime`, `formatDateText`, `formatTimeText` and `todayIn` are also in `@buildframe/ui/core`.
- Tests first.
- Tried in Chrome (light, dark, 400px, inside a SlideOver). Not checked yet: Safari or a real phone.

## 0.22.0 (2026-11-29)

Charts over time, shared.

- **New `@buildframe/ui/charts` with `TrendChart`:** lines or stacked bars, one axis, up to five series, legend, hover figures and a table view. Needs `recharts` (an optional peer: only an app that imports this entry installs it).
- **New tokens `--bf-series-1` to `--bf-series-5`** in light and dark, checked for colour blind separation. The older `--bf-chart-*` tokens are unchanged.
- **`DataTable` takes `toolbar={false}`** for a short list that is only read.
- Tests first.

## 0.21.0 (2026-11-29)

Counting a product's own page views, shared instead of copied.

- **New `trafficContext` / `browserTrafficContext` and `postTraffic`** (`@buildframe/ui/core`): visitor and session ids without a cookie, referrer host, utm values; nothing is built for Do Not Track or Global Privacy Control.
- **New `trafficFromRequest`** (`@buildframe/ui/server`): browser, system, device and place from the request, and a bot check. No IP address is read.
- Tests first.

## 0.20.0 (2026-11-28)

A customer's own domain is shown the same way wherever it is connected.

- **New `DnsRecords`:** the DNS records to create, the name and the value each with a copy icon button beside it (a tick only once the browser has taken it); column headings on a wide screen, stacked with labels on a phone.
- **New `domainStatus`** (also in `@buildframe/ui/core`) with the types `DnsRecord` and `DomainStatus`: the words and the `StatusPill` tone for pending, live, not connected and removed.
- Tests first: 7 new.
- Not checked: in a real browser at 400px and in dark mode (no playground yet, G6).

## 0.19.0 (2026-11-28)

An invitation page can now refuse a link that cannot be accepted.

- **`inviteDoor` reads `blocked`** (`ended`, `other_organisation`, `inactive_account`, `used_login`) and returns it as a closed door, with its text in `INVITE_CLOSED`. New `isInviteClosed` says whether a door is one of those texts. **A product that lists the closed doors by name must use it instead.**
- **`inviteDoor(invitation, email, tenantCode)`:** where each organisation has its own address, another organisation's invitation reads as invalid.
- Tests first.

## 0.18.1 (2026-11-27)

- **Fix, breaking:** `cameFromRecentRecovery` (0.18.0) refused every real reset, because Supabase Auth records a redeemed reset `token_hash` as `otp`, not `recovery`. It is replaced by `sealRecovery` (in the confirm route) and `provesRecovery` (before saving the password): a signature over the session the link made, plus a recent emailed link sign in.
- Tests first.

## 0.18.0 (2026-11-27)

Joining from an invitation and resetting a password, shared instead of copied into each product.

- **New `InviteNewAccountForm` and `InviteAcceptButton`**, and the pure `inviteDoor` (which screen an invitation link shows, so none offers a button that cannot work) with `INVITE_CLOSED` texts.
- **New `cameFromRecentRecovery`** (`@buildframe/ui/server`): the gate on choosing a new password without the old one.
- **`ForgotPasswordForm` takes `children`**, drawn above its button, for a bot check.
- Tests first.

## 0.17.0 (2026-11-27)

- **New `createSignupRoutes`** (`@buildframe/ui/server`): the `POST /api/signup` and `/api/signup/resend` handlers a product offers to a marketing site that holds no platform secret. The person check runs first, return addresses are an allow list, and the new organisation's address is answered as `site_url`.
- Tests first: 13 new.

## 0.16.1 (2026-11-27)

Dropdowns on phones: on an iPhone the list opened off the left edge of the screen and could not be used.

- **No more zoom on focus:** `base.css` gives fields at least 16px text where the pointer is a finger, so the phone does not zoom the page in. An app must import `base.css` to get this.
- **`Combobox`, `MultiCombobox` and `Popover` are placed within what can be seen** (the visual view), so a pinched in page or an open keyboard no longer pushes the list off screen; the dropdown opens upward when the keyboard covers the room below, and follows the view as it moves.
- Tests first: 4 new.
- Not checked: on a real phone before release; `HtmlEditor`'s link bubble still measures the old way.

## 0.16.0 (2026-11-26)

- **`RowsEditor` columns can be a dropdown:** `options` draws the searchable `Combobox` for that column, and `initial` sets what a new row starts with.
- Tests first: 1 new.
- Not checked: in a real browser at 400px and in dark mode (no playground yet, G6).

## 0.15.0 (2026-11-26)

- **New `RowsEditor`:** an editable list of small text rows with the columns the product names (single line or multiline): add up to `max`, change, move up and down, remove; errors keyed `<row>:<column>`; read only when `disabled`. It stacks on a phone.
- Tests first: 8 new.
- Not checked: in a real browser at 400px and in dark mode (no playground yet, G6).

## 0.14.1 (2026-11-26)

- **`useFlash` is exported** from the package root, so a product's own form can show "Saved" on `PageSaveAction` for a few seconds without repeating the timer. No behaviour change.

## 0.14.0 (2026-11-25)

The footer's social links: several of one network, in an order the merchant chooses.

- **`FooterForm`:** up to **10** social links (was 6), several of the same network allowed (for example a company page and a project page), and an up and down button on each row (`Move social link up` and `Move social link down`; the first cannot move up, the last cannot move down). A new row starts on the first network not yet used, and repeats the last one once all five are in use. The hint text says so.
- **`footerErrors`:** the "One link for each network" error is gone and `LINK_LIMITS.social` is 10; every address is still https on its own network's domain, and a `wa.me` or phone address is still refused on any row.
- **`cleanFooter`:** keeps repeated networks, in the order stored, up to 10 (it used to keep only the first of each network).
- **`FooterForm` takes `children`:** a product's own sections (for example a chat button card) are drawn inside the form after the social links, so the one Save in the page header covers them; the product's `onSave` saves them too.
- Tests first: 6 new and 2 changed, 421 in all.
- Not checked: the rows in a real browser at 400px and in dark mode (no playground yet, G6); reordering by keyboard beyond the buttons. A product on an older tag keeps its one-per-network rule until it re-pins.

## 0.13.0 (2026-11-25)

A tenant's header menu and footer, in one place (`@buildframe/ui/site`), after the Appearance form.

- **New `FooterForm`:** text under the logo, a closing line, up to 5 columns of up to 12 links (reorder with up and down, remove, add), and up to 6 social links, one per network (Instagram, Facebook, X, YouTube, LinkedIn). **New `MenuForm`:** up to 6 header links. Both use the new **`LinkRows`** (the words, the address and an "Or pick" list of the product's own pages that fills both in; a row stacks on a phone). The product passes `linkOptions` (its pages) and `onSave`; Save sits in the page header (`PageSaveAction`) and "Saved" flashes (`useFlash`).
- **No phone number can be a link:** `hrefError` accepts only a path of the site (`/about`), an `https://` address or `mailto:`. `tel:`, `sms:`, `javascript:`, `data:`, protocol-relative (`//host`), backslash paths and every other scheme are refused, and so are `wa.me` and WhatsApp web addresses. `socialUrlError` needs https on the network's own domain (`instagram.com.evil.example` is refused); there is no WhatsApp network.
- **Same checks on the server and on a public page:** `menuErrors`, `footerErrors`, `hrefError`, `socialUrlError`, `LINK_LIMITS` and `SOCIAL_NETWORKS` are plain functions (also in `@buildframe/ui/core`). **`cleanLinks` and `cleanFooter`** read stored data defensively for drawing a page: bad links, repeated or unknown networks and anything over the limits are dropped, never thrown.
- **New `useFormSave`:** the save flow the site editors share (check, call `save`, show the error, flash "saved"). `AppearanceForm` now uses it too; its behaviour is unchanged.
- Tests first: 49 new, 415 in all. Four deliberate breaks (phone links allowed, WhatsApp hosts allowed, validation skipped on save, repeated network allowed) each fail named tests.
- Not checked: the forms in a real browser at 400px and in dark mode (no playground yet, G6); reordering by keyboard beyond the buttons.

## 0.12.2 (2026-11-25)

"Saved" no longer sits in the header until the next change.

- **`PageSaveAction`:** when `saved` is true the button itself turns into a green "Saved" with a tick (spoken "Saved" for screen readers), so the answer is where the eye already is. The separate "Saved" word beside the button is gone.
- **New `useFlash(ms)`:** `const [on, flash, clear] = useFlash(3500)`, a message that shows for a moment and clears itself (a second `flash()` restarts the time; cleaned up on unmount). `AppearanceForm` uses it, so the button and the "Saved. Visitors see it on the next page load." line both go away after about 3.5 seconds, and editing a field clears them at once.
- Tests first: 3 new, 366 in all.
- Not checked: how the green button looks in dark mode at 400px.

## 0.12.1 (2026-11-25)

Save goes where the house puts it: the page header, top right.

- **New `PageSaveAction`:** a form's Save button drawn in the page header (`type="submit"` tied to the form by `form={formId}`), with a short "Saved" beside it and a Refresh icon after it. With the page's `PageHeader` declared after the form, the order is Save, Refresh, then the "?" help. Outside a `PageHeaderProvider` it draws in place.
- **`AppearanceForm` uses it** when the page has a header (new optional `formId`, default `appearance-form`); without one the button stays under the form, as in 0.12.0. Nothing else changes.
- **House practice:** a form screen puts its Save in the page header through `PageSaveAction`, not at the bottom of the form. Other forms move onto it as they are next touched.
- Tests first: 4 new, 363 in all; a deliberate break (the form never uses the header) fails a named test.
- Not checked: the header at 400px (the buttons share the row with the title).

## 0.12.0 (2026-11-25)

A tenant's Appearance screen, in one place. Two products already carried their own copy of this form; the third (a property portal) needed it, so it moves here.

- **New, `@buildframe/ui/site`:** `AppearanceForm` (logo, favicon, primary colour, primary in dark mode, accent colour, default mode, show the name beside the logo, show the light/dark switch, and any number of default pictures by slot, with a live sample), `AppearanceSample`, `ColorField` (picker and hex together, blank allowed).
- **What the product supplies:** `onSave(value)` answering `{ error }` (its own server action) and `renderImage(slot)` (its own picture upload, because where pictures are stored differs by product). Nothing in the form knows a table, a bucket or a product.
- **Same checks on the server:** `appearanceErrors`, `brandFromAppearance`, `emptyAppearance`, `APPEARANCE_MODES` are plain functions, also exported from `@buildframe/ui/core`. A colour is a six-digit hex or blank; the logo, favicon and default pictures are https addresses or blank; the mode is `system`, `light` or `dark`.
- **`themeInitScript(key, defaultMode?)`:** an optional second argument, `"light"` (the old behaviour, still the default), `"dark"` or `"system"` (follow the device). It applies only until the visitor has switched; a stored choice always wins. Existing calls are unchanged.
- Tests first: 16 new, 359 in all. Four deliberate breaks (hex check removed, sample text colour fixed, stored choice ignored, form saving despite errors) each fail a named test.
- Not checked: the form in a real browser at 400px and in dark mode (no playground yet, G6); the product's picture upload inside it.

## 0.11.1 (2026-11-22)

Three small fixes to the server-side files of 0.11.0, found by the first independent review of a product that uses them. No product had a failing file; each case needed an unusual value.

- `toXlsxFile`: the sheet name is cut to 31 characters **before** it is escaped (it was cut after, so a name with `&` near the end could be left as `&am`, which Excel reports as a corrupt file). The characters Excel forbids in a sheet name (`[ ] : * ? / \`) are removed, and a name with nothing left is `Export`.
- `toXlsxFile`: a number that is `NaN` or `Infinity` is written as an empty cell (it was written as `<v>NaN</v>`, which is not valid). `csvCell`, and so both CSV writers, prints it as an empty cell too (it printed the word).
- Tests first: 4 new, 343 in all, four deliberate breaks each failing a named test. One existing test asserted the old, wrong order (the escaped name at most 31 characters); it now checks the name as written.

## 0.11.0 (2026-11-22)

CSV and Excel downloads, in one place, and safe to open. Three products each carried their own copy of the server-side files; the browser export had no protection against formulas at all.

- **Fix, `toCsv` (browser export behind `downloadCsv` and every `DataTable` download):** a text cell, or a header, that starts with `=`, `+`, `-`, `@`, a tab or a carriage return gets a leading quote, so a row named `=HYPERLINK(...)` opens as text instead of executing. Real numbers (`-5`) and booleans are left alone; text that merely contains those characters later (an e-mail address) is unchanged. **Behaviour change to know about:** a text cell such as `"-5"` now reads `'-5` in the file; pass a number, not a string, when a column is numeric. The rule lives in one exported function, `csvCell`, which the server files below use too.
- **New, `@buildframe/ui/server`:** `toCsvFile(header, body)` (RFC 4180, CRLF, a UTF-8 byte-order mark so Excel reads non-ASCII text), `toXlsxFile(sheet, header, body)` (a dependency-free `.xlsx`: stored zip, escaped XML, control characters dropped, formulas never written, widths 10 to 48, sheet name cut to 31) and `fileResponse(format, baseName, header, body, { sheet?, cols?, ties? })`, the download `Response` every export route returns (right type, dated file name, `no-store`). The files are the ones account and Ecomm already shipped, moved here unchanged apart from sharing `csvCell`.
- **`ties` stays with the product.** With the table's `?cols=` the file keeps only the columns the person can see, in their order. Which export column belongs to which table column is product knowledge: each screen passes its own map (header text to column key; `"*"` ties every unlisted header to one column). A product keeps a small file with its maps and a thin `fileResponse` wrapper, so its routes do not change.
- Node only (`node:zlib` `crc32`): import it from route handlers and server code, never from a client component. It is not in `core`, so client bundles are unaffected.
- Tests first: 43 new, 339 in all (the 31 account tests for these files ported here, plus the formula guard). Eight deliberate breaks (numbers prefixed, CR unprotected, checksum zero, wildcard tie dropped, byte-order mark removed, `&` unescaped, sheet name ignored) each fail a named test; one change to the `cols` guard proved equivalent, because `pickExportColumns` already returns every column for an empty value.
- Proved in two products before release: account's 31 export tests pass unchanged through a wrapper over this code, and account and Ecomm both pass `npm run check` and a production build against it.
- Not covered: opening the files in Excel, Numbers or Sheets (the zip is checked structurally, every checksum recomputed).

## 0.10.0 (2026-11-21)

One look for every stat tile. Until now each page and product chose its own layout (stacked, inline or corner) and wrote its own adapter, so the same component looked different everywhere.

- **`StatTile`'s default layout is now `corner`** (the title and a large number at the left, the icon top right, the subtitle under it), the look the account console and Qevli already use. **No product renders differently from this change alone:** every product that uses the package's tile already passes `layout`. (Buildframe Sites draws its own local tile and is unaffected until it moves onto the package.) Products stop passing `layout` as they move onto this version; `stacked`, `inline` and `accent` stay in the package for the few screens that cannot take the default.
- **The corner tile fits narrow columns.** The title wraps to two lines (and is the tooltip when cut), and the big number is sized by the width of its own column (container queries): 30px when there is room, down to 18px, and it wraps rather than run under the icon. Measured in a 390px frame: two tiles across, number at 18px, no page overflow; at 360px a seven-digit amount wraps onto two lines.
- **`StatTile` is as tall as its cell by default** (`h-full`), so a tile in a list item or a link needs no extra class.
- **New `StatRow`:** the one grid for a row of tiles. Columns follow the number of tiles drawn (a `false` or `null` child, such as a tile shown only to some people, does not count, and Fragments are looked into): 1 to 6 across on a wide screen (more than six wrap); one across on a phone for one to three tiles, two across for four or more; every tile as tall as its cell; nothing drawn when there are none. `as="ul"` with `label` makes it a labelled list (each tile in an item). A component that itself renders several tiles counts as one child.
- Tests first: 21 new, 296 in all. A reviewer (fresh context) found 3 Majors in the first pass (the wrong note about Sites, the number overflowing a narrow tile, a Fragment counted as one tile) and a duplicate-key bug in the fix to the third; all fixed and tested, plus the Minors, fixed or documented here.
- A tile sizes its number by the width of its own column, so put it in a column that has a width (`StatRow`, or any grid cell). Placed in a plain flex row with no width it can shrink to almost nothing.
- Not covered by tests: the look in a real browser. The class-based tests cannot see overflow; it was measured by hand as above.

## 0.9.1 (2026-11-21)

Fixes to 0.9.0, found while moving the first product onto it and by the post-fix review. No product had pinned 0.9.0 yet.

- `StaffBanner`: product links on `http://localhost` or `http://127.0.0.1` (any port) are shown again. 0.9.0 dropped every plain-http link, which would have hidden the local-development links the platform console builds from its environment settings. Any other plain `http`, a look-alike host such as `localhost.evil.example` and `localhost@evil.example` stay refused.
- `StaffBanner`: while the exit action runs, the Exit button's accessible name is its visible text ("Exiting...") instead of a stale "Exit staff view".
- `SignOutButton`: new `wrapperClassName`, for the outer element that holds the button and its error message, so an app can make the button full width or place it in a flex row. `className` still styles the button itself.
- Tests: 4 new, 275 in all.

## 0.9.0 (2026-11-21)

Two components that six products each carried their own copy of. Moving a product onto them removes its copy; nothing else in the package changes.

- `SignOutButton`: signs out first, then goes to `to` (a plain link to the login page is a trap on a "not authorised" screen, because the proxy bounces a signed-in person straight back). Nothing is navigated when signing out fails, whether the function throws or resolves `{ error }` (how Supabase reports it); the person sees "Could not sign out" and can try again, and `onError` is called. Disabled while it runs, so a double click signs out once. Primary by default; takes `variant`, `size`, `className`, `children` (instead of `label`) and `fullReload` (a full page load instead of a client navigation, as Qevli's copy did).
  - **`to` is required** (the copies differed: `/admin/login` in TripSetu and Sites, `/app/login` elsewhere).
  - It is a client component, so `signOut` is a function prop and cannot be passed from a server component: each app keeps a tiny client wrapper that supplies `() => createClient().auth.signOut()`. The doc comment has the three-line example.
- `StaffBanner`: the bar shown while platform staff are inside a customer's organisation. Says whose data, read-only or "you can change things" (different tone and words, never colour alone), until when, and the recorded reason; an Exit button that disables itself while the exit action runs. Props: `session`, `exitAction` (a server action, used as the form action), **`formatTime` (required: it renders on the server, and a default would show the server's time zone)**, optional `links` to other product consoles (only `https:` and same-site paths are shown). A labelled region (`aria-label="Staff view"`), not a live region. An unreadable `expires_at` leaves "until ..." out instead of printing "Invalid Date".
  - Visible changes for the products that move onto it: the wording is "Staff view: <name> · read-only" everywhere; in the platform console it replaces "Inside <name> · can edit", and its edit tone changes from the accent colour to the warning tone.
- Both are exported from `@buildframe/ui`. Tests first: 22 new, 271 in all.
- Reviewed by an independent reviewer before release (fresh context): 14 findings, all Majors fixed, Minors fixed or documented above.

## 0.8.0 (2026-11-20)

- New entry point `@buildframe/ui/server`, for server code only (it uses Node's crypto): the helpers three products each carried a copy of.
  - `createBf(product)`: calls to the platform's `bf-signup` edge function with the project's secret key (`call`, `signUpOrganisation`, `requestPasswordReset`, `hashInviteToken`). The product name is bound once and cannot be overridden by a request body. An empty or missing key or url is refused, and a network failure or a non-JSON answer comes back as `ok: false`, never a throw.
  - `callRpc`, `callRpcEnvelope`, `callRpcPaged`: unwrap the database envelope `{ is_success, data, message, paging }` from any client with an `rpc` method. A failed envelope is an error, never data.
  - `createGoogleSignIn({ clientId, clientSecret })`: the Google sign-in handshake handled by the app (`configured`, `startSignIn`, `exchangeCode`) with state, PKCE, a hashed nonce, and checks of issuer, audience, expiry, nonce and verified email. `GoogleError` carries a code the callback maps to a message.
- `safeNext`, `authMessage` and the other auth helpers are unchanged (`@buildframe/ui/core`).
- Not in this release: `FormatContext` (package plan G2).

## 0.7.2 (2026-11-20)

- `Popover` (the menu behind "Move to", the column chooser, the Download choices): it now opens above its button when it would run off the bottom of the screen and there is room above, and never past the top. It always opened below before, so a menu on a row near the bottom of a page was cut off and unreachable (a `fixed` panel cannot be scrolled into view).

## 0.7.1 (2026-11-20)

- `StatTile` (the shared stats card) gains `subtitle`, `subIcon` and `subTone`: a line under the number with its own small icon, muted by default or coloured ok, warn, bad or brand ("3 due this week" with a clock, "2 late" in red with an alert). Icon, title (`label`), number (`value`), `tone`, `change`, `foot` and `href` are as before, so existing uses are unchanged. New `layout="inline"`: the icon at the left, the title above, and the number and subtitle on one line beside it, about half the height of the default `"stacked"`, for a row of tiles on a dashboard (the subtitle wraps under the number on a narrow tile). Also `layout="corner"` (title and a large number at the left, the icon in the top-right corner, the subtitle underneath) and `layout="accent"` (no icon tile: a coloured edge and a small icon before the title; the densest).
- `Board`: screen reader announcements in plain words ("Picked up WEB-149, position 1 of 4 in To do", "Dropped it in In progress, position 2 of 3") and instructions that point to the card's Move button, instead of dnd-kit's default that names ids.

## 0.7.0 (2026-11-20)

- `Board` and `moveItem`, in their own entry point `@buildframe/ui/board` (an app without a board does not bundle it). Columns of cards that move by dragging the handle (pointer, finger, or keyboard: Space, arrow keys, Space), or by each card's Move menu, so no one has to drag (WCAG 2.5.7). On a phone one column shows at a time with a tab row to switch. The caller owns the items and answers `onMove(id, toColumnId, toIndex)`; `moveItem` is the pure function that applies a move to the list (array order is the order inside each column).
- New dependencies: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (MIT). Chosen over a hand-written drag because it handles touch and keyboard dragging.

## 0.6.3 (2026-11-20)

- `DataTable`: the desktop scroll box is now `relative`, so screen-reader-only text (`sr-only` is absolutely positioned) in a cell scrolled out of view no longer widens the page with a sideways scrollbar.

## 0.6.2 (2026-11-20)

- `Tabs`: in URL-parameter and controlled mode a tab no longer has `aria-controls` pointing at a panel that does not exist (axe `aria-valid-attr-value`). Only `TabPanels`, which draws the panels, sets it.

## 0.6.1 (2026-11-20)

- `Tabs` and `TabPanels`: a keyboard-focused tab and the tab panel now show a focus ring (WCAG 2.4.7).
- `AvatarStack`: the overlap is 4px instead of 6px, so the second initial is no longer cut off.

## 0.6.0 (2026-11-20)

- New components: `Tabs` and `TabPanels` (URL parameter support), `Avatar` and `AvatarStack` (initials or image), `ProgressBar`, `Feed` (activity items with optional links).
- Category colours added to the theme, and `@buildframe/ui/base.css` for foundational styles (typography, reduced motion).
- Theme helpers: `useThemeToggle` and theme init for dark mode.
- `AppShell` simplified (theme logic moved into the shared helpers).

## 0.5.0 (2026-11-14)

- `HtmlEditor`, a rich text editor, in its own entry point `@buildframe/ui/editor` (an app that does not use it does not bundle it). Built on Tiptap 3 (ProseMirror, MIT). What you see is the html that is stored.
  - Toolbar: undo and redo, text style (the Combobox), bold, italic, underline, strikethrough, text size, colour and highlight, clear formatting, alignment, bulleted, numbered and check lists with indent, link, image, table, quote, divider, inline code, subscript and superscript.
  - Keyboard: "/" on a line opens the insert menu; Markdown-style shortcuts ("## ", "- ", "1. ", "[ ] ", "> ", "---"); Mod+K link, Mod+F find.
  - A bar over selected text, over a link (open, edit, remove) and over an image (alignment, width as a share of the page, description, remove).
  - Tables: size grid, add and delete rows and columns, heading row and column, merge and split.
  - Images three ways: uploaded through `onUploadImage`, by address, or embedded as base64 with `embedImages` (off by default, bitmap types only, shrunk to `maxEmbedBytes`). Paste and drop are simple: a copied picture or screenshot is uploaded (or embedded when there is no uploader); pictures inside text copied from a document are uploaded and the text keeps them.
  - Find and replace, a phone-width check, an HTML view (formatted, cleaned on the way back), full screen, a status bar (where the cursor is, words, characters, reading time), read only with `disabled`.
  - `onChange` fires for edits only, never for loading or focusing; an empty editor is `""`.
- `sanitizeHtml` (moved from buildframe_ecomm and widened to what the editor writes: alignment, colour, highlight, size, image width and alignment, checklists; `{ dataImages: true }` keeps base64 images), `cleanStyle`, `formatHtml`, `textStats`.
- `@buildframe/ui/rich-text.css`: `.bf-rich-text` styles the stored html on the public page exactly as in the editor. Four variables (`--bf-rich-link`, `--bf-rich-line`, `--bf-rich-muted`, `--bf-rich-soft`) point it at a page that is not on the bf palette. A checklist is stored without an `<input>`; the tick is drawn by this file.
- `Popover`: `open` and `onOpenChange` (controlled), `role="dialog"` for a panel holding a form, and a panel with nothing focusable now closes on Escape.
- New dependencies: `@tiptap/*` 3.34 and `@floating-ui/dom`.

## 0.4.0 (2026-11-05)

- The navigation bar now also shows for in-page navigation, not only sidebar links: a click on any internal `<a>` under `AppShell` or `NavProgressProvider` starts it, and a change of path or query string ends it (8 second safety). Opt a link out with `data-no-progress`. New tab, download, hash-only and same-URL links are ignored.
- `useNavProgress().start()` for code that calls `router.push` itself. `DataTable` calls it for `rowHref` rows. An `onRowClick` handler that navigates should call `start()` first.
- Console pages need no `loading.tsx`; this bar is the loading signal.

## 0.3.0 (2026-11-05)

- Navigation progress bar (from InsightUno, which had it from genfashion-app): `AppShell` now shows a 2px bar across the top while a sidebar link is loading. Colour is `--bf-accent` (teal, the logo's closing stop), identical in every product whatever its brand. No app code needed.
- `NavProgressProvider` and `LinkPending` are exported for links outside the shell. An app that kept its own copy (InsightUno) deletes it, with its `.nav-progress` CSS, and drops any `badge: <LinkPending />`, which would count a link twice.

## 0.2.0 (2026-11-05)

- Theme standard: `docs/theme-standard.md` says what every app takes from the package and what a product may change (the brand tokens only).
- Contrast fixes found in an audit of the apps: `--bf-muted` and `--bf-neutral-ink` in light mode are `#5f6a7e` (were `#667085`, 4.43:1 on `surface-alt` and `neutral-bg`); `--bf-brand-hover` in dark mode is `#1a62e8` (was `#168fe8`, 3.43:1 under white button text).
- New token `--bf-warn` (`#f5a623`, a fill for stars, ratings and markers). Class: `bg-bf-warn`, `text-bf-warn`.
- `test/theme.test.ts` checks that 21 text pairs stay at 4.5:1 in light and dark, and that the dark set and the follow-the-device set stay identical.
- Apps that took `#18233a` or `#0f1829` for the dark alternate surface: the package value is `#18233a`.
- `@buildframe/ui/family.css`: the older names the InsightUno family uses (`--bg-main`, `--card-bg`, `--text-heading`, `--brand` ...), each a `var(--bf-*)` alias. An app imports it instead of keeping its own copy of the values. `test/family.test.ts` checks every alias points at a token `theme.css` defines.

## 0.1.3 (2026-10-30)

- Help panel (from TripSetu): `PageHeader` takes `help`, which adds a "?" at the right end of the header opening a panel
  that explains the page. `PageHelp` is the button and panel on its own; `HelpSection` and `HelpSteps` build the text
  and work in server components.
- A CSV built in the browser can follow the visible columns: a `menuActions` item's `onSelect` now receives the keys of
  the columns the person can see, in their order. Pass them to `pickExportColumns` as `cols`.
- core: `toCsv` (export columns and rows to CSV text). Components: `downloadCsv`, `downloadText` (save it in the browser).

## 0.1.2 (2026-10-30)

- Dashboards (from buildframe_ecomm's dashboard): `StatTile` (icon, value, change against the period before, footnote, optional link),
  `DashCard`, `Change` (`upIsGood` false for errors), `BarSeries` (bars per day in plain CSS, one bar per key, a title per bar),
  `ShareBars` (each row's share of the largest), `PeriodSwitch` (7 / 30 / 90 days in `?days`, the default left out of the URL).
- core: `periodChange`, `bucketSeries` (days into weeks), `pickPeriod`.
- DataTable `paged={false}` (a whole short list: no rows-per-page or page buttons) and `refresh={false}` (no second Refresh in the
  page header when a page has two tables).
- DataTable search box: 192px wide from `sm` up (was up to 384px and growing); full width on a phone. The placeholder is also its title.
- DataTable toolbar: Views and Display are icon buttons like "⋯", with a tooltip (the active saved view's name is in the Views tooltip).
- Sidebar: condensed rows (13px, 16px icons, tighter padding and group gaps) indented under their group heading.
- NavItem `match`: the item is active under that path instead of under its `href`.

## 0.1.1 (2026-10-30)

- DataTable `pageSizes`: an app's own rows-per-page choices (buildframe-account uses 20, 50, 100).
- AppShell: `brand.wordmark` (the name in the product's own lettering), `menuExtra` (more controls in the account
  menu, such as an accent picker), `tenant` may be any element (a badge beside the name).
- SlideOver `closeOnEscape`: off for a panel only its close button may close.
- Google sign-in started by a server action (`google={{ action, next }}`) as well as by a link.

## 0.1.0 (2026-10-30)

- Theme: `bf-*` tokens on the InsightUno palette, light and dark, device-following opt-in; `brandCss` for runtime rebranding.
- Primitives: Button, ButtonLink, IconButton, Input, Textarea, Label, Field, FormError, FormNotice, Checkbox, StatusPill, Skeleton, EmptyState, Card.
- Combobox (from insightuno, plus ecomm's `clearable`, sizes) and MultiCombobox.
- SlideOver (state or routed) and SlideOverForm; Popover menu.
- DataTable (from ecomm): URL state, server paging, filters (one, many, date, date range, number range) with chips, phone cards, plus the advanced view: table or cards, column show / hide / reorder, row spacing, row selection with bulk actions, saved views (this browser), sticky header and first column, row click, export of the visible columns.
- PageHeaderProvider / PageHeader / PageActions (the topbar slot).
- core: parseList, applyList, matchesAny, inRange, pickExportColumns, safeNext, authMessage, signInErrorText.
- DataTable: no count line above the table (the footer has it); Download CSV / Excel in the toolbar's "⋯" menu (as buildframe-account); selection bar in the footer; compact rows by default; the checkbox cell is the tick target and never opens the row.
- Combobox opens on click, typing or arrow keys, not on focus.
- AppShell: sidebar (grouped links, longest-match active, desktop collapse, phone drawer), topbar with the page title and actions, account menu (name, role, tenant, links, dark mode, sign out).
- Auth: AuthShell (form column + optional poster), SignInForm (password and / or emailed code, Google), ForgotPasswordForm, ResetPasswordForm, ChangePasswordForm, SignUpForm with CheckEmail, GoogleButton.
- Removed the empty `./server` entry; server-safe helpers are in `./core`.
