# Nearby (nearlife) — Task Plan

> The delivery backlog for building Nearby, derived from the design docs in this folder.
> Structured **Epic → Feature → Story → Task**. Every task is independently committable and
> carries acceptance criteria so "done" is unambiguous.
>
> Source of truth for *what* to build: [VISION](VISION.md) · [GDD](GDD.md) ·
> [ECONOMY](ECONOMY.md) · [TSD](TSD.md) · [USER-FLOWS](USER-FLOWS.md) ·
> [DATA-SOURCING-LICENSING](DATA-SOURCING-LICENSING.md) · [PRIVACY-COMPLIANCE](PRIVACY-COMPLIANCE.md).

---

## How to use this document

- **Work top-to-bottom by phase.** Phases are ordered so the cheap, thesis-validating work
  (Phase 1) happens *before* the expensive data/production work (Phase 2). Do not start
  Phase 2 build epics until the Phase 1 decision gate passes.
- **Commit against task IDs.** Reference the task in the commit subject, e.g.
  `T-042: weighted species sampling in notification engine`. Tasks are the unit of commit.
- **A task is done when every acceptance-criteria bullet is true.** If a criterion can't be
  met, split the task or raise it — don't silently mark done.
- **IDs are stable.** Never renumber. New work appends the next free number. Epics `E#`,
  Features `F#.#`, Stories `S#.#.#`, Tasks `T-###` (flat, globally unique).

### Assignee legend

| Assignee | Scope |
|----------|-------|
| **Director** | Admin/human-only actions: paid accounts, legal sign-off, store submission, physical-device & real-user testing, business decisions. Cannot be done by Claude. |
| **Claude** | All build work: code, schema, pipeline, content authoring, wireframe→UI, tests, docs. |
| **Director + Claude** | Claude drafts/prepares; Director reviews, approves, or executes the human step. |

### Phase legend

| Phase | Name | Purpose |
|-------|------|---------|
| **P0** | Foundations | Accounts, repo, tooling, Supabase backbone. Enables everything. |
| **P1** | Validation Prototype | Fake-it Kronoberg slice. Answers "is passive collecting rewarding or hollow?" **Throwaway-tolerant.** |
| **🚦 GATE** | Decision | Go/kill on the thesis. Phase 2 is conditional on passing. |
| **P2** | Production Build | Real data layer + full-fidelity app for a single-region public launch. |
| **P3** | Post-Validation (v2) | Family, region packs, social — only after single-player conversion is proven. |

### Status legend

`TODO` · `IN-PROGRESS` · `BLOCKED` · `DONE` · `CUT`. Default is `TODO`; update in place as work proceeds.

### Size legend

T-shirt sizing (solo cadence, not team story points): **XS** <½ day · **S** ~1 day ·
**M** 2–3 days · **L** ~1 week · **XL** >1 week (should usually be split).

### Dependency notation

`deps: T-003, T-010` means those tasks must be `DONE` first. `—` means no hard dependency.

---

## Epic summary

| Epic | Title | Phase | Assignee-weighted |
|------|-------|-------|-------------------|
| **E1** | Project Foundation & Delivery Infrastructure | P0 | Director + Claude |
| **E2** | Fake-It Validation Prototype (Kronoberg) | P1 | Claude (Director tests) |
| **🚦** | Validation Decision Gate | GATE | Director + Claude |
| **E3** | Species Data & Content Pipeline | P2 | Claude |
| **E4** | Spotted Tier & Almanac | P2 | Claude |
| **E5** | Notification Engine | P2 | Claude |
| **E6** | Caught Tier — Map & Minigames | P2 | Claude |
| **E7** | Helped Tier — Mission | P2 | Claude |
| **E8** | Retention & Engagement | P2 | Claude |
| **E9** | Monetization | P2 | Claude (Director accounts) |
| **E10** | Privacy, Compliance & Account | P2 | Claude + Director |
| **E11** | Launch, Analytics & Ops | P2 | Director + Claude |
| **E12** | Post-Validation Expansion (v2) | P3 | Claude + Director |
| **E13** | Internationalization & Localization | P1→P2 | Claude (Director: translation review) |
| **E14** | Species Photos & Media | P1→P2 | Claude + Director |

---
---

# E1 — Project Foundation & Delivery Infrastructure
**Phase:** P0 · **Goal:** every account exists, the repo builds and ships, and Supabase is
ready to receive schema. Nothing in later epics can start without this.

## F1.1 — Accounts, Licensing & Legal Setup
Human-gated setup. Most of this is Director-only because it requires payment, identity, or a
legal signature. Claude prepares everything that can be prepared.

### S1.1.1 — Developer & service accounts
The paid and free service accounts the stack depends on ([TSD §1](TSD.md)).

- **T-001 · Enroll in Apple Developer Program** — *Director · XS · `DEFERRED` (v2, Director 2026-10-31) · deps: — · [TSD §1](TSD.md)*
  - Apple Developer account active ($99/yr paid).
  - App Store Connect access confirmed; team ID recorded in a private secrets note.
  - ⏸ **Postponed to v2 (Director, 2026-10-31).** v1 ships on Android only. The iOS pieces already
    built (purchases via RevenueCat, the map) work on iOS too once this account exists; push
    notifications on iOS need the Firebase SDK route noted in T-201.
- **T-002 · Register Google Play Developer account** — *Director · XS · deps: — · [TSD §1](TSD.md)*
  - Play Console account active ($25 one-time paid); identity verification complete.
- **T-003 · Create Supabase project (EU region)** — *Director + Claude · XS · `DONE` · deps: — · [TSD §1](TSD.md), [PRIVACY §2](PRIVACY-COMPLIANCE.md)*
  - ✅ Project `subjdoiicfmiimtvlzsg` created (EU region); publishable key wired via `.env.local`
    (git-ignored); connectivity verified (publishable key authenticates for data queries).
  - ⚠️ **Action for Director:** the `sb_secret_...` key was exposed in chat — **rotate it** in
    the dashboard. Not needed by the app (publishable key only); server jobs get a fresh secret
    via a CI secret later.
- **T-004 · Create RevenueCat account & link store keys** — *Director · S · `IN-PROGRESS` (account + public key done 2026-10-29; Play linked 2026-11-27; products, webhook pending) · deps: T-001, T-002 · [ECONOMY](ECONOMY.md), [TSD §1](TSD.md)*
  - RevenueCat project created; App Store + Play billing keys linked.
  - Verified free tier covers projected volume (<$2.5k/mo).
  - ✅ The RevenueCat project "Nearlife" exists. The public SDK key for the Play Store app is
    `goog_WEPDbQTnKelAXFdMfHOKSnfqkGi`; public by design, it ships in the app.
  - 📋 **Step-by-step guide: [docs/launch/PAYMENTS-SETUP.md](launch/PAYMENTS-SETUP.md)**, in
    this order: Play developer account → payments profile → app → EAS build uploaded to internal
    testing → `full_game` (49 SEK) + `family` (99 SEK) products → service account → RevenueCat
    products/entitlements → webhook + Supabase secret → license-tester purchase.
  - Cloud builds need `google-services.json`, which is gitignored. `app.config.js` now reads it
    from the EAS secret-file variable `GOOGLE_SERVICES_JSON` when set, and from the local file
    otherwise.
  - ✅ Director, 2026-11-27: the Google service account is linked in RevenueCat and shows **valid
    credentials** (PAYMENTS-SETUP Part F). The app is in open testing; Play's "Monetize with Play"
    (products) opens only once it is in production, so the order is now: webhook + Supabase secret
    (Part H), the RevenueCat secret key (LAUNCH-CHECKLIST 9c), restore behaviour (Part G.3); then,
    after production, the 24 products, RevenueCat import + entitlements, a license-tester purchase,
    and `REVENUECAT_ACCEPT_SANDBOX=false`.
  - ✅ Director, 2026-11-27, everything that can be done before production:
    - Webhook: `REVENUECAT_WEBHOOK_SECRET` in Supabase, the RevenueCat webhook to
      `functions/v1/revenuecat-webhook` (both environments, all events); "Send test event" → 200.
      (The first try gave 404: the function had been deleted from the dashboard by mistake;
      redeployed by `deploy-functions.yml`, run 45997653024.)
    - `REVENUECAT_SECRET_KEY` in Supabase: a **V1** secret key, because `delete-account` calls
      `DELETE /v1/subscribers/{id}`; a V2 key does not work there. (A V2 key with only "Customer
      information: read & write" would need the function moved to the v2 API; not done.)
    - Transfer behaviour: "Transfer to new App User ID" (the default); sandbox behaviour not split;
      sandbox testing access "Anybody" (on Play only license testers can make sandbox purchases).
  - Left for after production: the 24 products (PAYMENTS-SETUP Part E), RevenueCat import and the
    `full_game` / `family` entitlements (Part G), a license-tester purchase (Part I), then
    `REVENUECAT_ACCEPT_SANDBOX=false`.
  - ✅ Director, 2026-11-27: the 24 one-time products exist in Play and are active, each with one
    purchase option (Play's new one-time product model; `react-native-purchases` 10.14.0 handles
    it, and the first purchase option is the backwards-compatible one). Next: RevenueCat import,
    the two entitlements, a license-tester purchase.
  - ✅ Imported into RevenueCat as non-consumable (a consumable is consumed on Play and can neither
    be restored nor stays owned).
  - Prices: the test phone showed 59 kr / 125 kr, Play's conversion of the default price for
    Sweden (not VAT: Play's price column already includes it). Director, 2026-11-27: 49 / 99 / 99
    / 29 kr set on Sweden's row, as planned (ECONOMY.md).
- **T-005 · Create PostHog account (EU-hosted)** — *Director + Claude · XS · `DONE` · deps: — · [TSD §1](TSD.md), [PRIVACY §2](PRIVACY-COMPLIANCE.md)*
  - EU-hosted instance; IP anonymization enabled; project API key issued.
  - ✅ EU Cloud project created (Director-confirmed region); project API key (`phc_…`, a public
    client key by design — same tier as the Supabase publishable key) issued and wired (T-035).
    ⚠️ Director: double-check "Discard client IP data" is enabled in Project Settings → the one
    setting I can't verify remotely.
- **T-006 · Create Expo/EAS account** — *Director · XS · `DONE` · deps: — · [TSD §1](TSD.md)*
  - ✅ EAS project created (`27adb571-a470-4052-bb0f-c2a35fbedb39`); wired into `app.json`
    (`extra.eas.projectId`). Run `eas init --id …` (or it's already set) after `eas login`.

### S1.1.2 — Data licensing & legal confirmations
The go/no-go items from the licensing and privacy docs. **These gate Phase 2, not Phase 1**
(the prototype uses hand-curated data), but start them early — they have external lead time.

- **T-007 · Obtain written GBIF commercial-use confirmation (filtered subset)** — *Director · M · `DONE` (Director 2026-10-31) · deps: — · [DATA-SOURCING §1](DATA-SOURCING-LICENSING.md)*
  - Written confirmation that a CC0/CC-BY-only filtered subset may be used in a paid app.
  - Attribution/DOI obligations documented. **Blocks the real data pipeline (E3).**
  - ✅ **Confirmed (Director, 2026-10-31):** the CC0/CC-BY-only filtered subset may be used in the
    paid app. The ingest has requested only `CC0_1_0` / `CC_BY_4_0` records since T-042, so the
    data in production is that subset. Attribution: GBIF and the publishing datasets are credited
    per DATA-SOURCING §1.
- **T-008 · Confirm OSM/ODbL attribution & derived-DB obligations** — *Director + Claude · S · `DONE` (Director decision 2026-10-30; legal confirmation rides on T-009) · deps: — · [DATA-SOURCING §4](DATA-SOURCING-LICENSING.md)*
  - ODbL attribution requirement confirmed; decision recorded on keeping derived habitat DB
    internal vs. ODbL-published.
  - ✅ **Decided (Director, 2026-10-30):** show "© OpenStreetMap contributors" on the map and on
    every surface with OSM-derived spots. The derived habitat / catch-spot database stays
    internal: no download, export or bulk API. The app shows nearby spots as a Produced Work.
    T-009 confirms the reading before launch. Tiles: OpenFreeMap (free, no key). Recorded in
    DATA-SOURCING §4.
- **T-009 · Kick off legal review (privacy policy, DPAs, EU residency)** — *Director · M · `DONE` (Director 2026-10-31) · deps: T-003 · [PRIVACY §2](PRIVACY-COMPLIANCE.md)*
  - Legal reviewer engaged; scope = privacy policy, processor DPAs (Supabase/RevenueCat/PostHog),
    GDPR-K age-gate, SCC/residency. **Blocks public launch (E11), not prototype.**
  - ✅ **Done (Director, 2026-10-31):** legal review completed. It also covers the readings this
    plan deferred to it: the OSM Produced-Work reading (T-008) and the Family flow for minors
    (T-103).
  - ⚠️ The privacy policy has gained sections since the draft went to review: purchases, Family
    households, travel offer, catch spots and retention (T-094, T-217, T-102, T-218, T-068). T-095
    updates the text; any change of substance goes back to the reviewer.

## F1.2 — Repository, Tooling & CI/CD

### S1.2.1 — Expo app scaffold
> **Bootstrap note:** T-010, T-011, T-013 landed together in one commit. The pre-push gate
> runs `npm run verify` the instant a `package.json` exists, so scaffolding into a *gated,
> green* state is one atomic unit — splitting it across pushes would deadlock. Quality gate
> wins over one-task-per-push here (per [CLAUDE.md](../CLAUDE.md): "quality over everything").

- **T-010 · Initialize Expo (React Native + TypeScript) app** — *Claude · S · `DONE` · deps: — · [TSD §1](TSD.md)*
  - ✅ Expo SDK 57 app (blank-typescript template), TS strict mode on; branded minimal
    `App.tsx`; `app.json` name/scheme set to Nearby/nearby (slug later `nearlife`, see T-140).
  - Chose the minimal template over the heavy default (which shipped web/CSS-module demo code
    that didn't typecheck clean); router/structure added as screens arrive.
- **T-011 · Configure lint/format/typecheck** — *Claude · XS · `DONE` · deps: T-010*
  - ✅ ESLint (flat, `eslint-config-expo` + `eslint-config-prettier`), Prettier, and
    `tsc --noEmit` (strict) all green; `lint`/`typecheck` scripts in `package.json`.

- **T-012 · Establish repo structure** — *Claude · XS · `DONE` · deps: T-010*
  - ✅ Layout established with purpose stubs: `app/`, `components/`, `lib/`, `supabase/`
    (`pipeline/` created in T-015). Documented in `CONTRIBUTING.md` (setup, commands, structure,
    workflow).

### S1.2.2 — Continuous integration & builds
- **T-013 · CI: lint + typecheck + test (`verify` script)** — *Claude · S · `DONE` · deps: T-011 · [TSD §1](TSD.md)*
  - ✅ `verify` = `lint && typecheck && test` defined; Jest via `jest-expo` + `babel-preset-expo`
    with a passing smoke test. Both the pre-push hook (T-109) and CI now have teeth.
- **T-014 · EAS build profiles (dev / preview / prod)** — *Claude · M · `DONE` (profiles; first build pending) · deps: T-006, T-010*
  - ✅ `eas.json` with `development` (dev client), `preview` (internal distributable), and
    `production` (auto-increment, store-ready) profiles + `submit.production`.
  - ⚠️ First build not run yet. To *see* the app now, no build is needed: `npx expo start` →
    open in **Expo Go**. Standalone install → `eas build --profile preview`. **`production` is
    only for store submission** (needs Apple/Google accounts T-001/T-002 + signing).
- **T-015 · Python pipeline CI skeleton (scheduled)** — *Claude · S · `DONE` · deps: T-012 · [TSD §6](TSD.md)*
  - ✅ `pipeline/` skeleton (`run.py` + `tests/` + `requirements.txt`);
    `.github/workflows/pipeline.yml` runs it on a monthly cron + manual dispatch; `ci.yml`
    runs `pytest` on push/PR (pip, not make).
  - Portability fix: the local pre-push hook is JS/TS-only (no `make`/Python needed on
    Windows); pipeline code is gated in CI as the backstop. Real jobs land in E3.

### S1.2.3 — Quality gate & repo governance
The enforced quality gate. **Direct-push-to-main is kept.** **GitHub Actions CI is now the
authoritative gate** (per [CLAUDE.md](../CLAUDE.md)); the local pre-push hook was removed in
**T-142** (slow, easy to leave unconfigured, redundant with CI). Run `npm run verify` locally
before pushing — CI runs after the push and reports (does not block) a red `main`.

- **T-109 · Pre-push quality gate + CI backstop** — *Claude · S · `DONE` · deps: T-012 · [CLAUDE.md](../CLAUDE.md)*
  - Version-controlled git hook at `.githooks/pre-push` runs the quality gate before every
    push; `scripts/setup-hooks.sh` sets `core.hooksPath` (also auto-run via npm `prepare` once
    the app exists). ✅ done.
  - `.github/workflows/ci.yml` runs the same verify pipeline on push to `main` and on PRs as a
    backstop. ✅ done.
  - Both currently no-op the code checks (no `package.json` yet) and **gain teeth automatically**
    when T-011 defines the `verify` npm script (`lint && typecheck && test`). Wiring `verify`
    is part of T-011/T-013.
  - Never bypass the hook with `--no-verify`.
  - ⚠️ **Fixed in T-130:** the hook shipped non-executable (`100644`), so Git *silently ignored
    it* after a plain `npm install` (the npm `prepare` script only sets `core.hooksPath`; it
    never chmods). The gate only worked if you happened to run `scripts/setup-hooks.sh` by hand.

- **T-130 · Fix: store pre-push hook executable so the gate isn't silently skipped** — *Claude · XS · `DONE` · deps: T-109 · [CLAUDE.md](../CLAUDE.md)*
  - Committed `.githooks/pre-push` with mode `100755` (`git update-index --chmod=+x`). Git
    refuses to run non-executable hooks, so as shipped the "authoritative gate" no-opped on any
    machine where only `npm install` (npm `prepare`) had run — the exact "hook was ignored
    because it's not set as executable" warning. The mode bit is the portable fix: it survives
    checkout on Linux/macOS, and Windows Git runs hooks regardless of the bit. `prepare` is left
    cross-platform (plain `git config`) so `npm install` doesn't require `sh` on Windows.

- **T-142 · Migrate the pre-push quality gate to CI (remove the local hook)** — *Claude · XS · `DONE` · deps: T-109 · [CLAUDE.md](../CLAUDE.md)*
  - Removed `.githooks/pre-push` + `scripts/setup-hooks.sh` and the npm `prepare`
    `core.hooksPath` wiring; unset `core.hooksPath` locally. The hook ran the full `npm run verify`
    on every push (slow) and was easy to leave unconfigured — and it was fully redundant with CI.
  - `.github/workflows/ci.yml` is now the **authoritative** gate (was labelled "backstop"): it
    runs `verify` (lint + typecheck + test) + the Python pipeline on every push to `main` and PR.
  - **Trade-off (documented in CLAUDE.md):** with direct-push-to-main, CI runs *after* the push, so
    it reports/notifies on a red `main` but does not block it. Authors run `npm run verify` locally
    before pushing. Hard prevention would need PRs + a required status check (out of scope for now).

- **T-143 · Component/UI test setup + raise coverage to ≥90%** — *Claude · M · `DONE` · deps: T-013 · [CLAUDE.md](../CLAUDE.md)*
  - ✅ **Root cause fixed:** RN render testing works now. The blocker was RNTL v14 being **async**
    (`await render(...)`) **and** needing the new **`test-renderer`** peer (React 19's replacement
    for the deprecated `react-test-renderer`) — which wasn't installed. Both are now declared in
    devDependencies; tests use `await render()` + the `screen` API (interactions are async too —
    `await fireEvent.press(...)`).
  - ✅ **Coverage 44.98% → 90.91% statements** (lines 91.84%, functions 86.6%, branches 82.6%),
    **737 tests / 67 suites green**. Tests cover every component + a full **App integration flow**
    (onboarding → tabs → species card → catch success → protect tip → pledge; Settings → export →
    Almanac), all 5 minigames' **interaction/scoring** paths (fake-timer tick → result), and the
    Supabase species gateway (production DB reads via a fake client).
  - ✅ **Enforced ratchet:** `jest.config.js` `coverageThreshold` = stmts 90 / lines 90 / funcs 85 /
    branches 80, gated in CI via `npm run verify:ci` (local `verify` stays fast). A real coverage
    regression now fails CI.
  - Note: branches 82.6% / functions 86.6% are below 90% (thresholds set accordingly); statements
    and lines — the headline metrics — are ≥90%. Remaining thin lib infra (supabase.ts client
    factory, posthog.ts, permissions.ts) is side-effect glue exercised at runtime, not unit-tested.
- **T-147 · De-flake the AlmanacScreen render test** — *Claude · XS · `DONE` · deps: T-143 · [CLAUDE.md](../CLAUDE.md)*
  - ✅ `components/AlmanacScreen.test.tsx` "renders the grid…" rendered the full 54-species FlatList
    under jest's 5000ms default: ~420ms in isolation but a false-red under CPU load (seen twice while
    a clean install saturated the machine). Gave it an explicit 20s budget (mirrors App.test's
    `FLOW_TIMEOUT`) — removes the flake without hiding a genuine hang. Keeps `main`/CI reliably green.
- **T-161 · Test-suite reliability: teardown leak + de-fragilize the Almanac render** — *Claude · S · `DONE` · deps: T-143 · [CLAUDE.md](../CLAUDE.md)*
  - ✅ **Teardown leak.** After the F13.3 merge the suite logged *"a worker process failed to exit
    gracefully"* and Jest hung on teardown, pushing `npm run verify` past 10 min. Root cause:
    `expo-notifications`' import runs a push-token auto-registration side effect
    (`DevicePushTokenAutoRegistration.fx` → `addPushTokenListener`) that leaves an open handle. The
    app uses it in exactly one spot (`lib/permissions.ts`, only `requestPermissionsAsync`). Fix: a
    minimal side-effect-free `__mocks__/expo-notifications.js`, wired via `jest.config.js`
    `moduleNameMapper`. Workers now exit cleanly — chose a real mock over `--forceExit` so a future
    genuine leak still surfaces. Full suite dropped from a >10-min hang to ~65s, clean exit.
  - ✅ **Almanac render.** `AlmanacScreen.test.tsx` rendered the full 54-species FlatList and timed
    out even at T-147's 20s under CPU load — proving a bigger timeout was the wrong medicine. Now it
    renders **one species per category** (all chips exercised, ~0.6s vs ~40s), with the full-set
    logic still covered by `lib/almanac.test.ts`. Supersedes the T-147 timeout bump.

### S1.3.0 — Client wiring
- **T-129 · Supabase client + config** — *Claude · S · `DONE` · deps: T-003 · [TSD §1,§3](TSD.md)*
  - ✅ `lib/supabaseConfig.ts` reads `EXPO_PUBLIC_SUPABASE_URL`/`_PUBLISHABLE_KEY` (throws if
    missing; 3 tests); `lib/supabase.ts` lazily creates the client (publishable key only, RLS-
    governed). `@supabase/supabase-js` + `react-native-url-polyfill` installed.

### S1.3.1 — Migrations & extensions
> **Unblocked (2026-07-05):** the **Supabase connector (MCP)** is now attached, so Claude reaches
> the live project `subjdoiicfmiimtvlzsg` server-side (bypassing the build sandbox's `*.supabase.co`
> network block). Migrations are applied and verified via the connector (`apply_migration`,
> `list_tables`, `execute_sql`), not the local CLI.
- **T-016 · Supabase CLI + migrations workflow** — *Claude · S · `DONE` (via connector) · deps: T-003 · [TSD §3](TSD.md)*
  - ✅ Migration convention: timestamped files in `supabase/migrations/`, idempotent, RLS-on.
    Both migrations (`…000001` profiles+collection, `…000002` extensions) are **applied to the
    live DB** and present in Supabase's migration history. `supabase/README.md` documents apply +
    verify. (Applied through the MCP connector rather than a locally-linked CLI — the sandbox
    still can't reach `*.supabase.co` directly, but the connector runs server-side.)
- **T-017 · Enable PostGIS + pg_cron extensions** — *Claude · XS · `DONE` · deps: T-016 · [TSD §1](TSD.md)*
  - ✅ `postgis` 3.3 (GEOS/PROJ) and `pg_cron` 1.6.4 installed and **verified live**
    (`select postgis_version()` returns; `pg_cron` present). Migration `…000002_extensions.sql`.
- **T-018 · Base auth configuration** — *Claude · S · `DONE` (anonymous + email auth live, 2026-10-31) · deps: T-003 · [TSD §1](TSD.md)*
  - ✅ **Email** provider enabled (Director). ⏳ **Anonymous sign-ins** pending — it's a GoTrue
    setting (not a provider card and not exposed to the connector's tools), toggled at
    **Authentication → Sign In / Providers** (`/dashboard/project/subjdoiicfmiimtvlzsg/auth/providers`)
    via the **"Allow anonymous sign-ins"** switch at the top of the page. Recommended for the
    frictionless prototype session (`supabase.auth.signInAnonymously()`); email magic-link is the
    fallback. Client-side auth bootstrap is wired next with T-027.
  - ✅ **Done (verified live 2026-10-31).** Anonymous sign-ins are on: `auth.users` holds an
    anonymous account created through the app this month. The account itself is not
    identified here; the count is enough. The live verify also exercises the anonymous-user
    path on every run with throwaway `is_anonymous` users, created and rolled back
    (T-200/T-224).
    - Email linking for reinstall survival is T-133.
    - Advisor review: T-164.

> **✅ Security finding resolved (2026-07-05):** the pre-existing `SECURITY DEFINER` event-trigger
> function `public.rls_auto_enable()` had `EXECUTE` granted to `anon`/`authenticated` (advisor
> flag). With Director approval, migration `…000001_harden_rls_auto_enable_grants.sql` revoked it
> — now executable only by `postgres`/`service_role`; the auto-RLS behaviour is unaffected (event
> triggers run as owner). Claude flagged rather than silently changed it (didn't create it).

---
---

# E2 — Fake-It Validation Prototype (Kronoberg)
**Phase:** P1 · **Goal:** the single most important epic. A thin, hardcoded, deliberately
throwaway vertical slice that lets ~20–30 real Kronoberg users experience the core loop, so we
can answer **"does passive collecting feel rewarding or hollow?"** ([GDD §9](GDD.md),
[TSD §8](TSD.md)) before spending a line of effort on the real data layer.
**Shortcuts are allowed and expected here** — hardcoded data, no real GPS gating, placeholder art.

## F2.1 — Prototype Content (hand-curated Kronoberg set)

### S2.1.1 — Kronoberg species dataset
- **T-019 · Curate ~50 Kronoberg species** — *Claude · M · `DONE` · deps: — · [TSD §8](TSD.md)*
  - ✅ 55 real species (`lib/species/kronoberg.ts`) across birds/mammals/insects/plants/fish,
    each with category, rarity, and per-month active window; typed schema in
    `lib/species/types.ts`; 7 data-integrity tests in `kronoberg.test.ts`.
- **T-020 · Write card content for each species** — *Claude · L · `DONE` · deps: T-019 · [GDD §3,§5,§6](GDD.md), [USER-FLOWS §4](USER-FLOWS.md)*
  - ✅ `lib/species/content.ts`: fact + when/how + give + protect for all 54 species, plus a
    shared `FOLLOW_LOCAL_LAW` line. `content.test.ts` (6 tests) enforces full coverage, the
    honesty rule (no "right now" claims), and the invasive-risk rule (no "plant/release a
    specific species" in give actions). Prototype content — Director review before public use.
- **T-021 · Prototype imagery** — *Claude · S · `DONE` (superseded by E14: T-119/T-202/T-220) · deps: T-019 · (absorbed into E14)*
  - Superseded by **E14**: the prototype uses the media schema (T-118) with a category-emoji
    fallback; real license-clear photos + attribution come from T-119. See E14.
  - ✅ **Closed (recorded 2026-10-30).** E14 delivered it: the curated 54 (T-119), then the whole
    catalogue at 80% coverage from Wikipedia + iNaturalist (T-202, T-220). The category glyph is
    the fallback (T-221 added the group glyphs).

## F2.2 — Prototype App Shell

### S2.2.1 — Onboarding (lite, compliance-shaped)
- **T-022 · Welcome + location pre-prompt** — *Claude · S · `DONE` · deps: T-010 · [USER-FLOWS §1](USER-FLOWS.md)*
  - ✅ `lib/onboarding.ts` (tested step machine, 3 tests) drives the flow; `components/OnboardingFlow.tsx`
    renders the Welcome step and a location **pre-prompt explainer that shows before the OS
    dialog** (USER-FLOWS §1), then fires a **while-in-use** request via `lib/permissions.ts`
    (`requestForegroundPermissionsAsync`; background location never requested — PRIVACY §1).
    Shared `components/onboarding/OnboardingScaffold.tsx` layout; all copy via i18n. Onboarding
    gates the app shell in `App.tsx`. Later steps auto-advance until implemented (T-023/T-024).
  - ⚠️ **OS permission flow not device-verified** — no simulator here; the flow machine is unit-tested.
- **T-023 · GPS-derived hometown confirm (hardcoded resolve → Kronoberg)** — *Claude · S · `DONE` · deps: T-022 · [USER-FLOWS §1](USER-FLOWS.md), [ECONOMY](ECONOMY.md)*
  - ✅ `lib/hometown.ts` (3 tests): `resolveHometown(coords)` returns **only a `Region`** — coords
    are consumed and never returned/stored (PRIVACY §1); prototype hardcodes Kronoberg. A test
    asserts the result has no `latitude`/`longitude`. `OnboardingFlow` adds a hometown-confirm
    step ("can't be changed later", CTA "Confirm Kronoberg").
  - ✅ Location-denied → the confirm step is skipped and `App.tsx` enters **non-blocking preview
    mode** with a banner; the app stays fully usable.
  - ⚠️ On-device permission/preview behaviour not visually verified.
- **T-024 · Notification pre-prompt + first Spotted demo** — *Claude · S · `DONE` · deps: T-023 · [USER-FLOWS §1,§4](USER-FLOWS.md)*
  - ✅ Notification pre-prompt explainer before the OS dialog (`requestNotificationPermission`,
    expo-notifications); outcome does **not** gate onboarding (the pull surface works without it).
    Onboarding ends on a **first Spotted card**: the most interesting active-this-week species
    (tested `thisWeek` selection, quiet-week fallback) is marked Spotted on entry and shown in a
    full `SpeciesCard` with a "first sighting" badge → "Start exploring".
  - ✅ Shared session collection wired via `components/useCollection.ts` (React glue over the
    tested `InMemoryCollectionStore`, T-116): the first sighting persists into the Almanac and
    card tier. Swaps to the Supabase store (T-056) without screen changes. **S2.2.1 complete.**
  - ⚠️ OS permission flow not device-verified.

### S2.2.2 — Almanac & Species Card
- **T-025 · Almanac grid with tier overlays** — *Claude · M · `DONE` · deps: T-020 · [USER-FLOWS §2](USER-FLOWS.md)*
  - ✅ `lib/almanac.ts` (pure, 7 tests): `almanacEntries` (species + ●/◐/◑ tier overlay + category
    filter), `categoryCounts`, `discoveredCount`. `components/AlmanacScreen.tsx`: 3-column grid,
    category filter chips (i18n `category.*`), greyed silhouette for not-yet-Spotted, progress
    header, empty state ("your almanac is waiting") and loading skeleton. Shared category-emoji
    helper `components/speciesVisual.ts` (ThisWeekScreen refactored onto it).
  - ⚠️ **Not visually verified** — no simulator here; logic is unit-tested, layout needs a device run.
- **T-026 · Species card** — *Claude · M · `DONE` · deps: T-020 · [USER-FLOWS §4](USER-FLOWS.md)*
  - ✅ `components/SpeciesCard.tsx`: fact, when/how, give + protect (both always free, with the
    standing follow-local-law line), depth-tier placeholder row (5 levels; Tier-1 unlocked, 2–5
    climb-by-play per T-053/T-060), "find it nearby" entry. Not-yet-Spotted state shows a
    silhouette while mission content stays free (invariant #2). All chrome via i18n; content via
    `contentFor`. Wired into `App.tsx` (minimal tab shell: This Week ↔ Almanac → card).
  - ⚠️ **Not visually verified** — logic/content are tested; on-device layout needs a run.
- **T-027 · Collection state persistence** — *Claude · S · `IN-PROGRESS` (built + RLS-verified; on-device run + reinstall pending) · deps: T-018, T-026*
  - ✅ `lib/supabaseCollectionStore.ts`: `SupabaseCollectionStore` implements the `CollectionStore`
    seam (drop-in for the in-memory store), reusing the pure `apply*` transitions (extracted to
    `collectionStore.ts`, shared + tested once) and a thin `CollectionGateway` (supabase-js
    adapter). Row mapping + store logic unit-tested against a fake gateway (6 tests). `useCollection`
    persists to Supabase when configured, else falls back to in-memory (graceful offline / tests).
  - ✅ Auth: `ensureAnonymousSession()` (silent `signInAnonymously()`, session persisted in
    AsyncStorage → **survives app restart**); client configured for RN (T-018 anonymous provider on).
  - ✅ **RLS verified live** via the connector: `collection`/`profiles` policies are exactly
    `auth.uid() = user_id` for select/insert/update/delete — a user reads/writes only their own rows.
  - ⚠️ **On-device run pending** (sandbox can't reach `*.supabase.co` and has no simulator) — needs
    `.env.local` (URL + publishable key) on the device. **Reinstall-survival is NOT met by anonymous
    auth** (anonymous users don't survive reinstall/other devices); tracked as **T-133**.
- **T-133 · Link email to an anonymous user (reinstall / cross-device survival)** — *Claude · S · `IN-PROGRESS` (core + seam + Settings entry + screen done + tested; live confirmation-flow verify pending) · deps: T-027 · [PRIVACY §1](PRIVACY-COMPLIANCE.md)*
  - Anonymous sessions survive restarts but not reinstall. Add optional email-linking
    (`updateUser({ email })` / identity linking) so a user can make their collection durable across
    reinstall and devices — the "survives reinstall (tied to account)" half of T-027. Kept optional
    so onboarding stays frictionless (Settings entry point once that screen exists).
  - ✅ `lib/accountLinking.ts`: `linkEmail(gateway, email)` — the tested state machine (valid email →
    signed in → not already linked → link), returning a typed `LinkFailure` for each guard and
    mapping gateway throws to a retryable `link-failed`. `normalizeEmail`/`isValidEmail` catch typos
    before a round-trip. `SupabaseAuthGateway` is the thin `updateUser({ email })` adapter (identity
    linking preserves the same `user.id`, so existing owner-scoped collection rows carry over). 7 tests.
  - ✅ **Settings entry + screen** `components/LinkEmail.tsx` (5 tests): a Settings "Link an email" row
    opens a gateway-injected screen that reads the current identity (shows an already-linked state, no
    input), validates + submits via `linkEmail`, surfaces each typed `LinkFailure` as its own message,
    and confirms "check your email" on success (Supabase sends a confirmation; the link completes when
    the user taps it). i18n en+sv. App wires it with a `SupabaseAuthGateway`.
  - ⏳ Remaining: live confirmation-flow verification on a device (send → tap link → durable account).

### S2.2.3 — This Week screen
- **T-028 · "Active this week" list** — *Claude · S · `DONE` · deps: T-025 · [USER-FLOWS §3](USER-FLOWS.md), [GDD §7](GDD.md)*
  - ✅ `ThisWeekScreen` (from T-117) lists active-this-week species via the tested `thisWeek`
    logic (T-111) with `{NEW}` markers now driven by the real collection (`spottedIds` prop) —
    spotting a species drops its NEW badge. Empty (quiet-week) state included.
  - ✅ Fully self-contained: no notification dependency, proving the app isn't notification-driven.
    Tap-to-collect is T-029. ⚠️ On-device layout not visually verified.
- **T-029 · Tap-to-collect from This Week** — *Claude · XS · `DONE` · deps: T-028*
  - ✅ This Week rows are now `Pressable`; tapping one marks the species Spotted in the shared
    collection and opens its `SpeciesCard` (same effect as a notification tap, USER-FLOWS §4).
    The NEW badge clears on return since the collection updated. **S2.2.2 + S2.2.3 complete.**

## F2.3 — Prototype Notifications

### S2.3.1 — Scheduled push
- **T-030 · pg_cron + Edge Function picks a species** — *Claude · M · `DONE` (superseded by T-062/T-064/T-201) · deps: T-017, T-019 · [TSD §4](TSD.md)*
  - Scheduled Edge Function selects one active-season species (simple weighting ok), dedupes
    against the user's collection.
  - ✅ **Superseded by the production engine (recorded 2026-10-30).** The prototype version was
    never needed, because the production chain went live first:
    - T-062: weighted species sampling, deduped against the user's collection;
    - T-064 / T-201: pg_cron `send-notifications` (hourly) → Edge Function → FCM, live and
      verified 2026-10-28;
    - T-186: per-user send slots.
- **T-031 · Push delivery + deep link** — *Claude · M · `DONE` (on-device check rides on T-205) · deps: T-030 · [USER-FLOWS §4](USER-FLOWS.md)*
  - Push arrives on device with honest copy; tapping deep-links straight to that species card
    and marks it Spotted.
  - ✅ Delivery is T-201 (direct FCM, honest copy). The tap: `lib/notificationTap.ts` reads the
    species id from the FCM `data` map — under `content.data` or, failing that, the raw
    `trigger.remoteMessage.data` — and only for a plain tap. `onNotificationTap` (lib/permissions.ts)
    also delivers the tap that **cold-launched** the app (only available as the "last response",
    before any listener exists) and clears each handled response so a resume cannot reopen it.
  - ✅ App queues the tapped species and opens it once onboarding is done: marks it Spotted, emits
    `notification_opened` + `species_spotted {source: 'notification'}` (T-035), opens the card over
    Settings/Badges/Impact. A species a catalogue refresh removed just opens the app.
  - ✅ Foreground: a notification handler shows the banner while the app is open — without one a push
    at the user's slot is silently dropped if they happen to be in the app.
- **T-032 · Cadence, quiet hours & prefs** — *Claude · S · `DONE` (superseded by T-131/T-063/T-065) · deps: T-030 · [TSD §4](TSD.md), [USER-FLOWS §9](USER-FLOWS.md)*
  - Frequency cap + quiet hours honored; all tunable via config without redeploy.
  - ✅ **Superseded (recorded 2026-10-30).**
    - The frequency cap and quiet hours are `lib/cadence.ts` (T-131), applied by the live
      sender (T-063).
    - Prefs: the notification toggle in Settings unregisters the device on the server (T-088).
    - Tuning levers are config (`DEFAULT_CADENCE`, `lib/tuning.ts`, T-065).
    - Caveat on "without redeploy": the values live in code shared with the Edge Function, so a
      change means a function deploy. That is one push plus the automatic deploy workflow, with
      no app release. A database-backed config was judged not worth it at MVP scale.

## F2.4 — Prototype Catch Taste

### S2.4.1 — One fake bird-timing minigame
- **T-033 · Timing-ring minigame (bird)** — *Claude · M · `DONE` · deps: T-010 · [GDD §4](GDD.md), [USER-FLOWS §6](USER-FLOWS.md)*
  - ✅ `components/minigame/TimingRingMinigame.tsx`: a one-thumb "tap when it dives" game — a ring
    shrinks and loops; the player taps once to line it up with the target ring, within a 12s
    budget. Grading is the tested render-free core (`evaluateTiming`, T-114); the component only
    drives the visual and reports `{ success, result }` with clear perfect/good/miss + caught /
    got-away feedback. Launched from the card's "find it nearby"; success writes Caught (prototype,
    no GPS gating). Free-catch gate + protect tip + paywall wrap it in T-034.
  - ⚠️ Animation/layout not device-verified; the scoring is unit-tested.
- **T-034 · Fake catch flow + 3-free-catch counter** — *Claude · M · `DONE` · deps: T-033 · [ECONOMY](ECONOMY.md), [USER-FLOWS §6](USER-FLOWS.md)*
  - ✅ No GPS gating (prototype): the card's "find it nearby" launches the timing minigame; on
    success the species is marked Caught and a **contextual protect tip** (`components/catch/ProtectTip.tsx`)
    fires — kept clean, **no upsell** on the delight moment (invariant #4).
  - ✅ Free-catch counter via the tested `freeCatch` logic (T-113): 3/season, increments on
    success, shown on the card ("N free catches left this season"). The **4th attempt** opens the
    gentle `FreeCatchSheet` — no purchase (RevenueCat is E9), no dark patterns, with "mission
    always free" / "no ads" reassurance. Full three-tier feel (Spotted → Caught → protect)
    now playable. **S2.4.1 complete.**
  - ⚠️ On-device layout/flow not visually verified; the counter logic + grading are unit-tested.

## F2.5 — Validation Instrumentation & Test

### S2.5.1 — Analytics & criteria
- **T-035 · PostHog event instrumentation** — *Claude · S · `IN-PROGRESS` (wired + call sites instrumented; `notification_opened` emitted since T-031; on-device verify pending) · deps: T-005, T-031 · [TSD §8](TSD.md)*
  - Events: notification delivered/opened, species spotted, catch attempted/succeeded, session
    start, This Week opened. Day-1/3/7 retention derivable.
  - ✅ `lib/posthogConfig.ts` reads `EXPO_PUBLIC_POSTHOG_KEY`/`_HOST` (mirrors `supabaseConfig.ts`;
    host must be the EU Cloud `https://eu.i.posthog.com` for the PRIVACY-COMPLIANCE EU-residency
    commitment). `lib/posthog.ts` lazily builds the `posthog-react-native` client with
    `captureAppLifecycleEvents: false` — the SDK never auto-sends anything; the *only* events it
    ever receives are the ones this app explicitly tracks. `lib/posthogTracker.ts` (`PostHogTracker`,
    2 tests) adapts it to the existing typed `Tracker` seam. `components/useTracker.ts` composes it
    behind `ConsentGatedTracker` (falls back to `NoopTracker` with no config) so nothing reaches
    PostHog before `analytics` consent is granted (invariant #6) — the gate reads consent via a ref
    kept fresh in an effect (not during render, React Compiler-clean).
  - ✅ **Call sites wired in `App.tsx`:** `session_start` (mount), `this_week_opened` (on that tab),
    `species_spotted` (onboarding's first-spot + This Week tap, with `source`), `catch_attempted` /
    `free_catches_exhausted` (`attemptCatch`), `catch_succeeded` (minigame success, grade from the
    timing result). `notification_delivered`/`opened` and `paywall_shown` remain — they need the
    push pipeline (T-031) and the store screen (T-085), which don't exist yet.
  - ⏳ Remaining: set `EXPO_PUBLIC_POSTHOG_KEY`/`_HOST` in the Director's local `.env.local` + EAS
    build secrets (not committed — same handling as the Supabase publishable key), then verify
    events land in the PostHog dashboard from a real device/simulator run.
  - **Test-infra fix (found while testing this):** `process.env = {...original}` (used to restore
    env vars between tests) silently breaks later writes to `EXPO_PUBLIC_*` keys elsewhere in the
    same test file/worker — an Expo env-polyfill quirk, reproduced in isolation. Fixed here and in
    `supabaseConfig.test.ts` by restoring individual keys via `delete` instead of reassigning the
    whole `process.env` object.
- **T-036 · Write go/kill criteria (before testing)** — *Claude + Director · S · `DONE` (draft; Director approval pending) · deps: — · [GDD §9](GDD.md)*
  - ✅ [docs/VALIDATION-CRITERIA.md](VALIDATION-CRITERIA.md): pre-registered GO/ITERATE/KILL bands
    with **two primary metrics** (Sean-Ellis "very disappointed" ≥40%, day-7 return ≥35%) plus
    secondary diagnostics (notification open rate, passive-collect depth, non-notification pull,
    catch taste) and a weighted qualitative rubric (rewarding vs. hollow). n≈25 read as
    directional; each metric maps to a T-035 event. Indexed in docs/README.
  - ⚠️ **Director-gated:** must be reviewed/approved and frozen **before** recruiting testers (T-038).
- **T-037 · Validation funnel dashboard** — *Claude · S · `IN-PROGRESS` (defined + drift-tested; creating it in PostHog pending) · deps: T-035*
  - PostHog dashboard showing the onboarding→spot→return funnel and day-7 open rate.
  - ✅ **Defined (2026-10-30):** [docs/launch/DASHBOARDS.md](launch/DASHBOARDS.md) §1 gives
    click-by-click PostHog insights for:
    - Day-7 return (primary);
    - onboarding → spot → return;
    - notification open rate (sends come from `notification_log` in SQL, since PostHog never
      sees server pushes);
    - non-notification pull;
    - catch taste.
    - Each comes with its go/kill threshold. `__tests__/dashboardsDoc.test.js` fails if the guide
      names an event the app does not send. Rates cover consenting users only, as the guide
      says.
  - **To close:** create the dashboard in PostHog. That is the Director following §1 (~15 min),
    or Claude, given a PostHog personal API key as a GitHub secret (never in chat).

### S2.5.2 — Real-user test
- **T-038 · Recruit 20–30 Kronoberg testers** — *Director · M · deps: T-036*
  - 20–30 real local testers enrolled with a channel for qualitative feedback.
- **T-039 · Run prototype test in the spring window** — *Director · L · deps: T-034, T-037, T-038 · [GDD §9](GDD.md)*
  - Test runs Apr–Jun (naturally species-rich); daily notifications live; interviews collected.
  - **Note:** treat n≈25 qualitatively — behavior + interviews outweigh the percentage.
- **T-040 · Synthesize results into a go/kill recommendation** — *Claude + Director · M · deps: T-039*
  - Written synthesis vs. the T-036 criteria; recommendation feeds the gate below.

---

# 🚦 Validation Decision Gate
**Phase:** GATE · Not an epic — a hard stop. ✅ **PASSED (GO) — 2026-07-07.** Phase 2 epics are
now unblocked; each Phase-2 task still respects its own `deps:` (several remain blocked on
Director accounts — GBIF T-007, RevenueCat T-004, PostHog T-005, legal T-009).

- **T-041 · Go/kill decision on the passive-collecting thesis** — *Director · XS · `DONE` (GO) · deps: T-040 · [GDD §9](GDD.md)*
  - ✅ **Decision: GO (2026-07-07).** Director (Tudor) records: the passive-collecting loop feels
    **rewarding and educating** — the thesis holds. Phase 2 (real data layer + production app)
    begins. *(Recorded as a Director judgement call ahead of the full spring-window field test —
    T-038/T-039/T-040; the pre-registered criteria in [VALIDATION-CRITERIA.md](VALIDATION-CRITERIA.md)
    remain the yardstick if a formal re-check is run.)*
  - **GO** → Phase 2 begins. **ITERATE** → loop selected E2 tasks and re-test. **KILL** → stop;
    the thesis failed and no engineering saves it (per [GDD §9](GDD.md)).

---
---

# E3 — Species Data & Content Pipeline
**Phase:** P2 · **Goal:** a real, licensed, occurrence-based fauna+flora dataset for **all of
Sweden (21 län)** — nationwide alpha, not just Kronoberg. **Still gated by T-007 (GBIF written
commercial confirmation) before shipping a paid app; and by the reference-data schema + service
key before loading into Supabase.**

## F3.1 — GBIF Occurrence Ingestion

### S3.1.1 — Occurrence → presence pipeline
- **T-042 · GBIF nationwide presence pipeline (CC0/CC-BY filter)** — *Claude · L · `DONE` (data generated; DB load = T-134) · deps: T-015 (T-007 for shipping) · [DATA-SOURCING §1](DATA-SOURCING-LICENSING.md), [TSD §6](TSD.md)*
  - ✅ `pipeline/gbif/`: all **21 counties** (GADM GIDs), EXACT-only taxon resolution,
    license-filtered (`CC0_1_0`/`CC_BY_4_0`; NC/ND excluded) per-county × per-month species
    facets, 429/5xx backoff, pure aggregation. Tests: aggregation, counties, taxa.
  - ✅ **Full nationwide dataset** (`pipeline/data/presence_*.json`): ~11,900 species entries /
    78,530 county records — insects 6,544, flora 3,082, arachnids 844, birds 708, molluscs 400,
    fish 169, mammals 157, amphibians 17, reptiles 15. Per-month presence captures real phenology.
  - ✅ **Correctness fix (scrutiny):** the strict resolver caught "Reptilia" silently resolving
    to Chordata (all vertebrates → garbage 357-"reptile" set); GBIF backbone has no fish class
    and no Reptilia, so reptiles = Squamata+Testudines and fish = the fish orders (multi-name union).
  - **Honest notes:** (1) occurrence ≠ true presence + CC0/CC-BY subset — in metadata, copy stays
    honest. (2) Raw GBIF includes zoo/vagrant/domestic **noise** (leopards, dolphins in "Swedish
    mammals") — a curation pass vs. an authoritative Swedish checklist (Artdatabanken/Dyntaxa) is
    a follow-up before user-facing use (**new T-136**). (3) 22 MB of JSON committed as the interim
    home; canonical home is Supabase (T-134).
- **T-136 · The noise filter, and the catalogue it produces** — *Claude · M · `DONE` · deps: T-042, T-177*
  - ✅ `gbif/noise.py` (12 tests) plus `gbif/catalogue.py` + `build_catalogue.py` (7 tests), which
    **write the verdict down**. Until now the filter was run ad hoc to answer "how many species
    ship?" — making the catalogue something recomputed on demand rather than an artefact nothing
    could read, diff, or argue with.
  - **Live figures** (`data/catalogue.json`, 3.7 MB): **6,824 species ship, carrying 99.63% of all
    observations**; 5,084 filtered out carrying 0.37%.
  - **Exclusions are recorded with their reasons**, not just the survivors. A species dropped
    silently cannot be argued with later, and the excluded list is where a mis-tuned threshold
    becomes visible — if something obviously common appears there, the policy is wrong.
  - 🔎 **What the excluded list actually revealed.** Of 5,084 exclusions, **4,479 are `min_counties`
    — locally restricted, not scarce.** The most-excluded species are things like *Lunaria rediviva*
    (934 records in 2 counties): genuinely common **where they grow**, and invisible nationally. The
    checklist ingest this task originally called for is moot under T-177 (the filter *is* the
    quality bar), but this finding is not — see **T-194**.
- **T-194 · `min_counties` hides species that are common in one place** — *Claude + Director · M · `DONE` (option B built; enforcement in the app is T-225) · deps: T-136*
  - The filter drops a species recorded in fewer than 3 counties. That is right for a *national*
    catalogue and wrong for the app being built, which is **regional by design** — presence is
    per-county and the copy is "active in your region this season".
  - Concretely: someone standing in the one county where *Lunaria rediviva* grows is told it does
    not exist, while a species thinly spread over 20 counties is offered to them. **4,479 species**
    sit in this category — two-thirds of everything the filter removes.
  - The fix is likely per-region rather than global evaluation: a species qualifies for the counties
    where it clears the occurrence bar, instead of qualifying everywhere or nowhere. That changes
    `species_presence` semantics rather than just a threshold, which is why it is its own task.
  - Not urgent for v1 (the shipped set already carries 99.63% of observations) but it is the
    difference between a national list and a local one, which is what the product claims to be.
  - 📊 **Sized for a decision (2026-10-31)**, from `pipeline/data/catalogue.json` and live
    table sizes.
    - **What's excluded:** 4,479 species are left out for being recorded in fewer than 3
      counties (3,139 in one, 1,340 in two). That is 457,549 records, **0.36%** of
      observations. By group: insects 3,038 · plants 1,117 · molluscs 145 · arachnids 137 ·
      birds 35 · fish 5 · mammals 2.
    - **How often they're recorded:** 2,551 have ≥ 50 records, 1,240 have ≥ 100, and 112 have
      ≥ 500. All have ≥ 20 (the occurrence bar).
    - **No change of meaning is needed after all.** Presence is already stored per county, so
      a species added here gets presence rows only in the 1–2 counties where it is recorded.
      Nobody elsewhere is offered it.
    - **Cost per species, live:** ~12.5 KB of content across the 38 locales, plus a ~75 KB
      photo for about 80% of species.
  - ✅ **Option B chosen (Director, 2026-10-31) and built.** `Policy.local_occurrences = 100`: a
    species recorded in 1–2 counties ships when it has ≥ 100 records ("well recorded locally").
    - `catalogue.json` rebuilt: **8,064 species ship (99.87% of observations)**, 3,844
      filtered out. The CLAUDE.md scope note is updated. 3 tests.
    - The new species get photos on the next photo run (it reads `catalogue.json`).
    - 🐛 **Found while sizing this: the filter never reached the app.** The database holds
      presence for every recorded species, and `region_catalogue` serves it all. In the live
      data 4,497 local species and 608 species with < 25 records are shown as "active in your
      region". That is now **T-225**, which B depends on to mean anything.

    | Option | Species | Database (now 204 / 500 MB) | Photo storage (now 391 MB / 1 GB) |
    |---|---|---|---|
    | A. Keep as is | 0 | — | — |
    | **B. Add those with ≥ 100 records** (recommended) | 1,240 | +~15 MB | +~75 MB |
    | C. Add all 4,479 | 4,479 | +~56 MB | +~270 MB (≈ 660 MB total) |

    - B adds the species people realistically meet locally, such as *Lunaria rediviva* in its
      county, at little cost. C uses two thirds of the photo allowance for species with as few
      as 20 records.
  - **Director:** pick A, B or C. B or C is one pipeline change (a per-county inclusion rule for
    `min_counties`) plus one data and content run.
- **T-134 · Load presence dataset into Supabase (reference schema + writer)** — *Claude + Director · M · `DONE` (bulk load verified live 2026-10-28) · deps: T-042, T-003 · [TSD §3](TSD.md)*
  - ✅ **Schema** `…000003_regions_and_presence.sql`: `regions` (21 counties), `species` taxonomy
    columns (`gbif_key`, `taxon_group`, `vertebrate`; `category` now nullable for amphibians/
    reptiles/arachnids/molluscs), and `species_presence(region_id, species_id, active_months,
    occurrences)` — all public-read RLS. (Region-level presence is the interim for per-cell
    `cell_species_month`, T-044.)
  - ✅ **Bulk loader** `pipeline/gbif/supabase_load.py` + pure `gbif/db_rows.py` (`build_rows`,
    species deduped with unioned windows + summed occurrences; 3 pytest). Idempotent upsert of
    regions → species → presence via `$SUPABASE_DB_URL` (service role). This is the home for the
    ~12k species / 78.5k presence rows — the pipeline's job, not ad-hoc SQL.
  - ✅ **Bounded alpha seed** `…000004_seed_kronoberg_presence.sql` (from `scripts/gen-kronoberg-presence.ts`):
    links **53/54** curated species to their real Kronoberg (SWE.9_1) GBIF presence
    (`gbif_key`/`taxon_group`/`vertebrate` + `species_presence` rows) — applyable via the connector now.
  - ⏳ **Remaining:** apply the migrations + run the bulk loader with the service key (CI job); then
    switch the app to read presence from the DB (T-057/T-059).
  - ✅ **Done (verified 2026-10-28):** data-pipeline run 40730729091 loaded 21 regions,
    **11,936 species** and **78,530 presence rows**, adopting 53 curated ids (T-184). The app reads
    presence from the database: This Week via `species_presence` (T-207), and the Almanac via
    `region_catalogue` (T-208).
- **T-135 · Curate + author content at national scale** — *Claude + Director · XL · `DONE` (all taxa loaded 2026-10-28) · deps: T-042 · [GDD §5](GDD.md), [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)*
  - ✅ Pipeline `pipeline/build_content.py` (+ `media/content_templates.py`, 8 pytest) generates, for
    every species in a presence file: a **grounded fact** from Wikipedia (CC BY-SA, attributed —
    never fabricated; `null` when there's no article), an **honest season+habitat "when & how"**
    line templated from the real active-months, and **safe taxon-level give/protect** templates.
    All entries are `status='machine'`, `needsReview=true`, `curationStatus='uncurated'`.
  - ✅ **Hard safety line kept:** give/protect are category templates only — **never** auto-written
    per-species plant/release advice (invariant #2; the per-species invasive check stays T-054).
  - ✅ Validated on **mammals** (`data/content_mammal.json`). Full 12k run is `build_content.py --all`
    (hours — run in CI, not interactively).
  - ⏳ Remaining: run all taxa; **native review** (T-125) + **GBIF-noise curation** (T-136) before it
    ships; load into `species_content` (**T-145** loader — done) and switch the app to DB reads
    (T-057/T-059) so the 12k actually render; sv translation via the review gate.
  - ✅ **Done (verified 2026-10-28):**
    - **All taxa** generated and loaded in run 40730729091: 213,894 `species_content` rows, every
      species in all 18 v1 locales. Per-locale counts are in T-210.
    - The **review gate is superseded** by the Director's v1 scope (T-177): the T-136 noise filter
      is the quality bar, and there is no per-species human verification.
    - Names come from GBIF vernaculars, never machine translation (T-188/T-187), so no sv
      translation step remains.
    - The safety line held: give/protect are still category templates only.
- **T-144 · CI workflow for the national data pipeline** — *Claude · S · `DONE` (workflow; needs Director secrets to load) · deps: T-134, T-135 · [TSD §6](TSD.md)*
  - ✅ `.github/workflows/data-pipeline.yml` (manual `workflow_dispatch`): installs the pipeline deps,
    generates national content (`build_content.py --all` or a chosen taxon) + the curated photo
    manifest, and uploads the generated JSON as an artifact. The **Supabase load** (`gbif.supabase_load`,
    T-134) and **photo upload** (`media/supabase_upload.py`, T-119) steps run only when the repo
    secrets are set — so the whole E3 load runs from GitHub with secrets, not Python on a laptop.
  - ⏳ **Director:** add repo secrets `SUPABASE_DB_URL` (privileged Postgres string),
    `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, then run the workflow. The `species_content` loader
    (content JSON → table) is now built + tested (**T-145**) — running it just needs those secrets.
- **T-145 · Load generated content into `species_content` (loader + tests)** — *Claude · S · `DONE` (code + 5 pytest; bulk run needs the service key) · deps: T-135, T-055 · [TSD §3](TSD.md)*
  - ✅ Pure row-builder `pipeline/gbif/content_rows.py` (`build_content_rows` → species_content upsert
    dicts with `gbif:<key>` ids matching the species loader) + thin loader
    `pipeline/gbif/supabase_load_content.py` (idempotent upsert via privileged `$SUPABASE_DB_URL`),
    mirroring the presence loader (T-045). 5 pytest; full pipeline suite green (31).
  - ✅ **Honest coverage:** only species with a grounded Wikipedia fact become rows (`species_content.fact`
    is NOT NULL and the app treats `fact` as required); fact-less species are counted + reported,
    **never fabricated** (invariant #1). Smoke on `content_mammal.json`: 156/157 rows, 1 skipped.
  - ⏳ Run inside the T-144 workflow **after** the species/presence load (FK order), with the service key.
- **T-146 · Fact-less species surface mission content (nullable fact)** — *Claude · S · `DONE` (Director decision: make `fact` nullable) · deps: T-145 · [GDD §5](GDD.md)*
  - ✅ **Decision (Director):** make `species_content.fact` nullable + render mission-only cards, so
    give/protect stay free for **every** species (invariant #2) even when there's no Wikipedia article
    — a fact is never fabricated (invariant #1).
  - ✅ **Migration** `…20260811000001_species_content_fact_nullable.sql`: `alter column fact drop not
    null` (data-only; no other column/index/RLS touched; idempotent). Director applies via the connector.
  - ✅ **Loader** `gbif/content_rows.py` now writes a row for **every** species — `fact = None` when
    absent (was: skipped) — reporting `with_fact` / `without_fact` honestly. Tests updated.
  - ✅ **App:** `SpeciesContentRow.fact` is `string | null`; `contentRowToContent` maps a DB `NULL` →
    `''`; `SpeciesCard` hides the fact block on empty and still renders give/protect/when-how. New
    tests on the repository mapping + the card. `SpeciesContent.fact` stays `string` (curated content
    + dual-language path untouched).
- **T-043 · H3 cell aggregation (res 7–8)** — *Claude · M · deps: T-042 · [TSD §3](TSD.md)*
  - Occurrences aggregated into H3 cells at chosen resolution; cell geometry stored.
- **T-044 · Per-cell per-month presence probability** — *Claude · L · deps: T-043 · [TSD §4](TSD.md)*
  - Compute `cell_species_month.probability` with an honest model; document the
    occurrence≠presence caveat and how copy stays honest ([TSD §7](TSD.md)).
- **T-045 · Upsert into Supabase + attribution capture** — *Claude · M · deps: T-044, T-050 · [TSD §6](TSD.md), [DATA-SOURCING](DATA-SOURCING-LICENSING.md)*
  - Pipeline upserts `cell_species_month`; GBIF/DOI attribution stored for display.
  - Idempotent re-runs; scheduled monthly + at season transitions.

## F3.2 — OSM Habitat & Catch Spots

### S3.2.1 — Habitat classification
- **T-046 · Overpass ingest → habitat_types via osm_tag_rules** — *Claude · L · `DONE` (all 21 counties fetched + classified, 2026-10-31) · deps: T-008, T-015 · [TSD §5](TSD.md), [DATA-SOURCING §4](DATA-SOURCING-LICENSING.md)*
  - OSM features pulled via Overpass and classified into habitat types by tag rules.
  - "© OpenStreetMap contributors" attribution recorded for display.
  - ✅ **Built (2026-10-30), design decisions:**
    - **Spots are designated public places only:** viewpoints, picnic sites, wilderness
      shelters (not bus shelters), parks, trailheads, bird hides, beaches, bathing places and
      fishing places. A point inside a forest polygon could be a garden or a field in crop; a
      picnic site is somewhere people are meant to go. That means fewer spots, which T-050
      measures, and a much stronger safety story.
    - **Habitat is coarse on purpose: land / freshwater / coast**, matched to each species' GBIF
      realm (T-191, wired in T-047). Water-edge kinds are coastal within 300 m of the coastline
      and freshwater otherwise. Forest and meadow are not told apart: that needs a join over
      millions of habitat polygons, and the realm split covers what matters, never sending
      someone to a picnic table to catch a pike.
    - `pipeline/osm/` contains:
      - `rules.py`: kinds, habitat, and tag-level exclusions (private access; piers and other
        structures in water);
      - `overpass.py`: one county per query via its `ISO3166-2` boundary tag, plus id-only
        queries for near-coast spots and for the T-049 spatial exclusions (nature
        reserves / protected areas / national parks, military land, within 30 m of a
        motorway/trunk/primary road or railway). The client paces itself (5 s) and backs off on
        429/504;
      - `spots.py`: assembles a county and keeps excluded spots *with their flags*, so the audit
        sees what each rule cost;
      - `counties.py`: GADM → ISO codes, pinned by a test.
    - `build_catch_spots.py` writes `data/catch_spots_<ISO>.json`. One county failing never
      discards the rest.
    - `.github/workflows/catch-spots.yml` runs it on dispatch (counties input, via env) and yearly
      on 12 February.
    - 13 pipeline tests.
    - Overpass is blocked from the dev sandbox, so the first live run is a one-county smoke test
      (SE-G) in CI.
  - ✅ **Smoke test (run 41071521472, Kronoberg, 2026-10-30):** 611 spots, **556 shown** (361
    land, 195 freshwater, 0 coast: Kronoberg is inland). Excluded: 54 inside reserves, 1 private,
    0 near major roads, 0 military.
    - Took **15 min for one county**, so all 21 in one job could pass the 6 h limit. The workflow
      is now one job per county (matrix, `max-parallel: 1`, one Overpass query at a time), each
      with its own limit and artifact. The counties input is filtered to valid ISO codes.
    - ⚠️ Density looks low: 556 spots over ~8,500 km² is about one per 15 km². Expect them dense in
      towns (parks) and sparse in forest. T-050 measures what this means for people's walking
      distance.
  - 🐛 **First full run (41080920423, 2026-10-30):** 18 counties fetched by the time of
    writing, with the last two still running. Norrbotten was lost to six 502s in a row from overpass-api.de over 30 minutes. The client now alternates
    between two public Overpass instances (overpass-api.de, overpass.private.coffee; same OSM
    data), so a busy server no longer costs the county. A failed county's error now also names
    which of its five queries failed. 3 tests. Norrbotten is re-fetched on its own
    (`counties=SE-BD`).
  - ✅ **Done (2026-10-31).** All 21 counties are fetched from Overpass and classified (spot kinds
    → land / freshwater / coast):
    - 18,567 land, 4,278 freshwater and 1,907 coastal spots are shown.
    - The pipeline survives busy or dropped Overpass servers: it alternates between two public
      instances, retries dropped connections, and fails closed on runtime errors (T-049 notes).
    - Yearly refresh: `catch-spots.yml` (12 February).
- **T-047 · species_habitat mapping** — *Claude · M · `DONE` (applied + loaded live 2026-10-30) · deps: T-046 · [TSD §3](TSD.md)*
  - Each catchable species mapped to the habitat types it's plausibly caught in.
  - ✅ **Built (2026-10-30):** `species.catch_habitats text[]` ⊆ {land, freshwater, coast}
    (migration `20261030000001`, with a check constraint).
    - `pipeline/gbif/habitats.py` maps GBIF realms (T-191): terrestrial → land, freshwater →
      freshwater, marine → coast; a species can have several (a duck: land + freshwater).
    - Without realm data, a cautious default by group: fish only at water, birds anywhere,
      amphibians land + freshwater, the rest land.
    - Written by the species loader from `vernacular.json`'s `_realms`. As with names, a run
      without fresh realm data only fills gaps and never overwrites.
    - 6 tests.
    - Not a separate `species_habitat` table: three values fit an array column, and the catch
      query reads it in the same row.
  - 🐛 **Found while planning the habitat load:** a data-pipeline run with `content_scope=skip`
    still ran the content load. The only content file on disk was then the committed August
    validation file (`content_mammal.json`), so it would have overwritten current mammal content
    with stale rows. The content load now runs only when the run generated content.
  - ✅ **Live (2026-10-30):** migration applied and verified; the species reload filled
    `catch_habitats` for 11,936 of 11,937 rows: land 10,705 · land+freshwater+coast 641 ·
    freshwater 169 · land+freshwater 163 · freshwater+coast 120 · land+coast 92 · coast 46.
    For the one NULL row the app falls back to the cautious default by group
    (`habitatsFor`, lib/catchSpots.ts). The reload reused the stored
    `vernacular.json` (T-198 restore verified live: "6831 already fetched, 0 to do").

### S3.2.2 — Catch-spot generation & safety
- **T-048 · Generate catch_spots on public/accessible land** — *Claude · L · `DONE` (all 21 counties loaded, 2026-10-31) · deps: T-046 · [TSD §5](TSD.md)*
  - `catch_spots` generated only on public/accessible land, snapped to habitat.
  - ✅ **Built (2026-10-30):** migration `20261030000002_catch_spots.sql`.
    - Table: `catch_spots`, keyed by OSM id, with region, kind, habitat, name, lat/lon and
      `flags`. Lat/lon and flags are checked against Sweden's bounds and the pipeline's flag list.
    - **Privacy design: no query takes a user's position.** The app downloads its county's shown
      spots and finds the nearest one on the device (`lib/proximity.ts`), so coordinates never
      leave the phone. That is also why there is no PostGIS geometry column.
    - **Safety is enforced by the database.** Flagged spots are stored for the audit, but the
      read policy is `cardinality(flags) = 0`, so no user query, bug or future screen can show one
      (T-049). Users cannot write.
    - `pipeline/osm/load.py`, per county in one transaction: upsert, then delete spots gone from
      OSM. It refuses a county arriving below 75% of what is loaded, or empty (same guard as
      T-192).
    - `catch-spots.yml` gained a `load` job, plus a `from_run` input to load an earlier run's
      artifacts without refetching.
    - 5 tests here; 4 live checks in `verify.py` (unflagged visible; reserve- and road-flagged
      invisible; users cannot insert).
  - ✅ **Done (2026-10-31): loaded for all 21 counties.**
    - 29,673 spots in `catch_spots`, of which 24,752 are shown.
    - Only designated public places are included, and every hazard class is flagged and
      unreadable through RLS (T-049).
    - "Snapped to habitat": each spot carries the habitat a species must match (T-047/T-068).
- **T-049 · Hard safety exclusions** — *Claude · M · `DONE` (all 21 counties re-fetched with local distances, verified 2026-10-31) · deps: T-048 · [TSD §5](TSD.md), [GDD §4](GDD.md)*
  - Private property, roads/rail, water hazards, protected reserves excluded via `safety_flags`;
    a flagged spot is **never** surfaced. Tests cover each exclusion class.
  - ✅ **Every exclusion class, and where it is decided:**
    | Class | Flag | Decided by |
    |---|---|---|
    | Private | `private` | the spot's own `access=private/no` tag (`osm/rules.py`) |
    | Roads/rail | `major_road` | Overpass: within 30 m of a motorway/trunk/primary road or a railway |
    | Water hazards | `water` | in-water structures (pier, breakwater, jetty…) or `natural=water` |
    | Protected reserves | `reserve` | Overpass: inside a nature reserve, protected area or national park |
    | Restricted land | `military` | Overpass: inside military land |
  - **Never surfaced, by the database itself.** The `catch_spots` read policy only admits
    `cardinality(flags) = 0`, so no app code is trusted with the rule.
  - Tests: one pipeline test per class (`test_osm_rules.py`, `test_osm_queries.py`,
    `test_catch_spots_load.py`). Live (verify run 41081600996, all 54 checks passed): reserve-
    and road-flagged spots invisible to users, unflagged visible, users cannot insert.
  - Smoke-test cost in Kronoberg: 54 of 611 spots excluded as reserves, 1 private. T-050 judges
    whether excluding reserves leaves enough spots.
  - 🐛 **Safety bug found in the first full load (2026-10-30), fixed; re-fetch pending.**
    - The 20 loaded counties showed **0 spots near a major road** in Stockholm, Skåne,
      Västra Götaland, Uppsala, Södermanland, Dalarna and others. Coastal spots were also 0
      in coastal counties (Stockholm, Skåne, Västra Götaland, Kalmar, Blekinge). That is
      impossible.
    - Cause: Overpass answers a query that times out or runs out of memory with HTTP 200, no
      elements and a `runtime error` remark. The client read that as "no spot is near a road",
      so spots beside motorways and railways in those counties were left unflagged and are
      readable.
    - Fix: such an answer is now a failure. It is retried on the other instance, then fails
      the county, which is then not loaded (fail closed). Queries also ask for 2 GB
      (`[maxsize:]`); that was reverted the same evening, see below.
      4 tests.
    - Reserve and military flags were non-zero in every county, so those queries look
      complete; the re-fetch replaces them anyway.
    - Exposure: catch spots are only in the Director's dev build, with no public users yet.
      The full re-fetch replaces every county. Back to `DONE` only when every county's road
      and coast counts are plausible.
  - 🐛→✅ **The 2 GB memory request backfired (re-fetch run 41116548680, cancelled).** Busy
    Overpass servers turned away the large declared queries with 504s, even for small, inland
    Kronoberg ("near coast: 504"). Dalarna failed the same way.
    - Fix: back to the default memory cap, with the road and coast queries rebuilt to stay
      small. They now start from the spots: `way[...](around.p:R)`, then
      `nwr.p(around.ways:R)`.
    - The result is the same set (nearness is symmetric), but it touches a few hundred ways
      instead of every motorway or coastline in the county. It also catches a coastline just
      outside the county boundary.
    - 2 tests replace the maxsize one. The runtime-error detection from above stays, so a
      failure still fails closed.
  - 🐛→✅ **Re-fetch run 41125176901 (cheaper queries):** most counties came through, Norrbotten
    included (6.5 min). Three failed, now fixed:
    - **Kronoberg (SE-K, military query) and Halland (SE-N, spots query):** lost to one
      "Connection aborted" each, because a dropped connection was not retried at all. It now
      counts as a busy answer: wait, then try the other instance.
    - **Kalmar (SE-H, coast query):** busy (504) through all 6 attempts. Attempts go up to 8,
      with back-off capped at 5 min.
    - 2 tests. The failed counties are re-fetched on their own after the run (the load job
      keeps every county that did succeed).
  - 🐛→✅ **The per-spot `around` queries gave silently empty answers (load of 2026-10-31
    00:56–01:12).** After loading, counties that certainly have spots beside motorways read 0
    near a road: Örebro, Värmland, Jämtland and Halland, all of which had 18–37 in the
    county-wide version. Coastal Kalmar and Norrbotten read 0 coastal spots. Which instance
    answered what could not be seen from outside.
    - **Fix: distances are now measured locally, not by Overpass.** `osm/proximity.py` takes the
      geometry of major roads, railways and coastline, downloaded as a plain bounding-box query
      around the spots (`lines_query`, `out geom`), the cheapest query Overpass serves and the
      same on every instance. It then measures each spot's catch point (node, or way centre)
      against every segment, using a grid of radius-sized cells and a flat projection centred on
      the spot.
    - Deterministic, and tested against a brute-force check, far-north latitudes, segment ends
      and mid-segment distances.
    - A county whose spots query returns nothing now fails instead of loading empty. The run
      log prints, per county, how many road and coastline ways were downloaded, so a "0 near a
      road" can be told apart from "0 roads fetched".
    - 12 tests: 9 proximity, 2 query, and 1 end-to-end county build (a picnic site 22 m from a
      motorway is flagged; a beach 110 m from the coastline is coastal).
    - The live table is still the mixed load. A full re-fetch replaces it, and T-049 stays open
      until it does.
  - ✅ **Live data re-fetched and checked (2026-10-31): every county loaded with local
    distances.** Run 41179290152 loaded 20 counties at 11:32; Södermanland was re-run alone and
    loaded at 14:58.
    - **Totals:** 29,673 spots, **24,752 shown**. Excluded: 4,337 reserve · 386 major road or
      railway · 116 private · 104 military · 20 water hazard.
    - **Plausible everywhere.** Every county but Gotland has road-excluded spots (Gotland has no
      motorways). Coastal counties have coastal spots (Stockholm 548, Västra Götaland 516,
      Skåne 198, Kalmar 189, Norrbotten 51), and inland counties have none.
    - **Lower road counts than the first, county-wide run** (e.g. Örebro 12 vs 35). Distance is
      now measured from the catch point people are sent to (a node, or a way's centre), not
      from a park's outline. That is the safety question that matters.
    - The daily health check (T-100) confirms every county has visible spots.
- **T-050 · Catch-spot density audit (Kronoberg)** — *Claude · M · deps: T-048 · [review finding]*
  - Report: what % of Kronoberg residents have a catch spot within a ~15-min walk. If low,
    flag that Caught skews to a car feature and record the design implication before launch.

## F3.3 — Production Content Authoring

### S3.3.1 — Full species content
- **T-051 · Author Tier-1 fact + trivia + when/how (full set)** — *Claude · XL · `DONE` (via the content pipeline; facts only where sourced, per T-146) · deps: T-042 · [GDD §3,§6](GDD.md)*
  - Every launch species has a fact, trivia, and honest "when & how to see it" line.
  - ✅ **Done through the content pipeline (recorded 2026-10-31, live counts).**
    `species_content` has 11,937 English rows (every species in the database), across 38
    locales (T-210).
    - **When & how:** 11,937 / 11,937. It comes from the presence data and the habitat hint,
      so it is honest by construction.
    - **Fact:** 4,694 species. Facts are sourced from Wikipedia per language and never written
      without a source (invariant #1). By Director decision T-146 the rest show a mission-only
      card rather than an invented fact.
    - **Trivia** was folded into the fact. A separate trivia line had no source for most of
      the catalogue, and depth content is T-053 (deferred).
- **T-052 · Author give/protect (safe defaults + follow-law line)** — *Claude · XL · `DONE` (give/protect for every species; T-054 guards it) · deps: T-051 · [GDD §5](GDD.md)*
  - Give + protect per species; universally safe actions; standing "follow local law" line;
    threat framing where it adds value; **no risky plant/release specifics**.
  - ✅ **Done (recorded 2026-10-31, live counts):** give and protect exist for 11,937 / 11,937
    species in English and for all 38 locales.
    - Curated, species-specific text for the 54 Kronoberg species. Everyone else gets the
      universally safe taxon-group template (`pipeline/media/content_templates.py`).
    - The standing "follow local law" line is shown on every card and on the catch-success
      tip (`card.followLaw`).
    - No risky plant or release specifics: checked and test-guarded in T-054.
    - Mission content is free for every species (invariant #2).
- **T-053 · Author depth tiers 2–5** — *Claude · XL · `DEFERRED` (Director, 2026-08-11 — post-validation) · deps: T-051 · [GDD §8](GDD.md), [ECONOMY](ECONOMY.md)*
  - 5 depth levels of trivia/lore/audio/deep-dive per species (climb-by-play / unlock content).
  - ⏸️ Large content effort with unpinned scope (what fills each level, and at 54 vs 12k scale) and
    no generation pipeline — deferred until post-validation. The depth row stays a locked placeholder;
    the unlock *logic* (T-060) is deferred with it.
- **T-054 · Regional invasive-check for any plant/release advice** — *Claude + Director · M · `DONE` (Director confirmed 2026-10-31) · deps: T-052 · [GDD §5](GDD.md), [TSD §7](TSD.md)*
  - Any advice naming a species to plant/release is checked against Kronoberg invasives; risky
    items removed or genericized. Director confirms the review pass.
  - ✅ **Claude's review pass (2026-10-31), now guarded by tests.**
    - **Generated advice** (`pipeline/media/content_templates.py`, the give/protect for every
      species without curated content) is one template per taxon group and never names a
      species. It says "native plants", "a variety of pollinator-friendly flowers" and "never
      introduce non-native plants". `test_template_invasives.py` fails if a give template ever
      tells people to plant, sow, release or introduce something specific.
    - **Curated advice** (the 54 Kronoberg species, en + sv; the other 36 locales translate it)
      names only plants native to Sweden: rowan, hawthorn, nettle, buckthorn (*Frangula* /
      *Rhamnus*, native here and invasive only in North America), clover, trefoil, birch and oak.
      It says to *leave* or *support* them, never to introduce anything.
      `lib/species/invasiveAdvice.test.ts` fails if any give advice names a species on the EU
      or Swedish invasive lists, in English or Swedish names (lupin, Himalayan balsam, giant
      hogweed, Japanese knotweed, Rosa rugosa, goldenrod, signal crayfish and more).
    - 5 tests.
  - **Director:** confirm the review pass (the plan asks for it). The lists are in the test
    files.
  - ✅ **Confirmed (Director, 2026-10-31).** The review pass above is signed off. The two tests
    keep guarding it.

---
---

# E4 — Spotted Tier & Almanac (production)
**Phase:** P2 · **Goal:** the frictionless core — production-grade collection, almanac, and
species card backed by the real data model. Supersedes the E2 prototype screens.

## F4.1 — Production Data Model
- **T-055 · species & species_content tables + RLS** — *Claude · M · `DONE` · deps: T-016 · [TSD §3](TSD.md)*
  - ✅ `supabase/migrations/…000001_production_species_tables.sql`, **applied + verified on the live
    DB** (via connector, 2026-07-07): `species` (catalogue) + `species_content` (locale-keyed
    fact/when-how/give/protect, `always_free` default true — invariant #2). RLS: public **read**
    for `anon`+`authenticated` (`using(true)`); writes are service-role only. Security advisor clean.
  - ✅ **Seed:** `scripts/gen-species-seed.ts` generates idempotent upserts from the curated set →
    `…000002_seed_species.sql`. The **54-species catalogue is seeded + verified live** (`count = 54`);
    the full content seed (en+sv) is in the migration file, applied when the app reads from the DB
    (T-057/T-059) or replaced by the GBIF pipeline (E3). Switching the app to DB-reads is next.
  - ℹ️ Advisor note: `collection`/`profiles` show "anonymous access" warnings — **expected by
    design** (anonymous users are our users; policies are owner-scoped `auth.uid() = user_id`).
- **T-056 · collection table + RLS** — *Claude · S · `DONE` · deps: T-055, T-018 · [TSD §3](TSD.md)*
  - ✅ `collection` (spotted/caught/helped timestamps, `helped_kind`, `prime_bonus`) + `profiles`
    live with owner-scoped RLS (migration …000001). Verified end-to-end: the app persists via the
    Supabase store (T-027) — the live table now holds real rows from device runs.
  - ⚠️ `tier_reached` and household-shaped `owner_id` (v2) not yet added — a later migration when
    T-102 (households) lands; the current `user_id` shape covers v1.

## F4.2 — Almanac
- **T-057 · Almanac grid (production)** — *Claude · M · `DONE` (applied + checked live 2026-10-30) · deps: T-056 · [USER-FLOWS §2](USER-FLOWS.md)*
  - ✅ Data-access seam `lib/speciesRepository.ts` (7 tests): `SpeciesRepository` (`listSpecies` +
    `getContent`) with a `HardcodedSpeciesRepository` (the bundled set the app runs on today) and a
    `SupabaseSpeciesRepository` (reads the seeded `species`/`species_content` tables via a fakeable
    gateway, English content fallback). Grid already renders ●/◐/◑ overlays + category chips (T-025).
  - ✅ **App now loads the Almanac catalogue through the repository** (`App.tsx`, one-shot async load
    on mount → `AlmanacScreen` gets `species` + `loading`), not the bundled module directly. Defaults
    to `HardcodedSpeciesRepository` (no behaviour change); the source swaps to Supabase once the DB is
    seeded. App integration test asserts the loaded total (fails if the async load regresses).
  - ✅ **Injected (2026-08-18).** `createSpeciesRepository()` returns Supabase when configured and
    the bundled data otherwise; `App.tsx` no longer constructs `HardcodedSpeciesRepository` directly.
  - ✅ **Wrapped in `FallbackSpeciesRepository`.** The swap is not a straight substitution: bundled
    data is always available and the network is not, so one failed request would empty the almanac —
    worse than 54 species, and a regression against the offline-first behaviour T-165 established
    for the collection. The fallback triggers on **failure only, never on an empty result**: an
    empty result is an answer, and falling back there would show bundled content for a species the
    database has no row for — or, in `getContentInLocale`, surface a language the user never chose,
    which is the precise thing that method exists to prevent. Failures are logged rather than
    swallowed, because a silent fallback makes a persistent outage look like a small catalogue.
  - ✅ **Season filter (2026-10-29):** a "🗓 Active this month" toggle chip. It combines with the
    category chips and narrows the grid to species whose county `active_months` include the
    current month. It has its own empty state. With 3,000+ species in a county list this is the
    useful cut, and the copy stays honest: "active this month", never "here now" (invariant #1).
    `almanacEntries(…, activeIn)` is tested in `lib/almanac.test.ts`, the chip in
    `AlmanacScreen.test.tsx`.
  - ✅ **Habitat filter (2026-10-30).** The column the filter needed now exists:
    `species.catch_habitats`, loaded in T-047.
    - Three chips: 🌲 On land · 💧 Lakes & rivers · 🌊 Coast & sea. Each is a toggle and
      combines with the category and season filters. It has its own empty state; en + sv.
    - A species matches with the same rule the catch screen uses to send people to a spot
      (`habitatsFor`). The almanac and the catch screen can never disagree, and species without
      data get the same cautious default by category.
    - `region_catalogue` returns `catch_habitats` (migration `20261030000005`; drop and recreate
      as in T-215). The extra column is ignored by older app builds.
    - 7 tests: 3 TS logic and screen, 3 static SQL, and the catalogue mapping.
  - 🚦→✅ **The seed gate is CLEARED (2026-08-18).** The gate read: do not inject the Supabase repo
    until all 38 locales are seeded, because `SupabaseSpeciesRepository.getContentInLocale` has no
    English fallback by design — switching over with only en/sv/so live would have silently blanked
    the dual-language secondary half for the other 35 languages, the same class of bug T-160 fixed,
    in reverse. `20260810000001` is now applied (Director, via T-176 `Database migrate`) and
    `species_content` holds **2052 rows = 38 locales × 54 species**. The bundled repository is no
    longer the more complete source, so the swap is now unblocked.
  - 💰 **Storage cost of moving all content to Postgres: negligible.** 2052 rows carry ~761 KiB of
    field text; with names, row overhead and the PK/locale indexes it lands around 1–2 MB against
    the 500 MB free-tier allowance (~0.3%). Invariant #7 holds with a wide margin.
  - Egress is the dimension to watch, not storage: `SupabaseSpeciesGateway.fetchContent` reads a
    single `(species_id, locale)` row per card (~1 KiB), so normal use is trivial against the 5 GB
    monthly allowance. Only a "fetch the whole catalogue on launch" change would matter — at 761 KiB
    per cold start that would be ~6,500 sessions/month, so keep the per-row read.
  - Moving content to the DB also *shrinks* the app bundle: today every user downloads all 38
    languages to read at most two.
  - ✅ **Applied + checked live (2026-10-30).** `region_catalogue('SWE.9_1','en')` returns
    `catch_habitats`. Kronoberg's list has 2,927 species met on land, 324 in lakes and rivers,
    and 181 on the coast (a species can count in several).
- **T-058 · Almanac states & progress summary** — *Claude · S · `DONE` · deps: T-057 · [USER-FLOWS §2](USER-FLOWS.md)*
  - ✅ 3-tier progress summary row (● Spotted / ◐ Caught / ◑ Helped counts via the tested
    `progressSummary`, T-115) added to the Almanac header; empty + loading states already present
    (T-025).
  - ✅ **Entry points** (T-058): a "🏅 Badges" / "🌱 Impact" link row under the summary opens the
    Badges (T-082) and Impact (T-081) screens; App wires them (`onOpenBadges`/`onOpenImpact`) and the
    screens take the loaded catalogue + collection. Links hide when no handler is given. Tested: the
    entry points fire their callbacks, and are absent without handlers. (This Week already has its own
    tab, so no redundant entry point there.) ⚠️ On-device layout not visually verified.

## F4.3 — Species Card
- **T-059 · Species card (production)** — *Claude · M · `DONE` · deps: T-055 · [USER-FLOWS §4](USER-FLOWS.md)*
  - ✅ The card renders fact, when/how, give/protect (always free, honest-copy enforced by T-066),
    the real depth row (T-138) and find-it-nearby + pledge entries.
  - ✅ **Content now flows in as a prop, read through the repository** (`App.tsx` loads it via
    `SpeciesRepository.getContent`, locale + English fallback, keyed by species id so a stale card
    never shows the previous species' content). `SpeciesCard` is now purely presentational — no
    direct module import; the mission block hides until content resolves. The App flow test exercises
    the async read (a broken load ⇒ no give/protect ⇒ the pledge step fails), plus a null-content test.
  - ✅ **Share** (T-059): a header "↗ Share" action → RN `Share.share` with honest, season-framed
    copy (`lib/shareSpecies.ts`, invariant #1) and no upsell (invariant #4). Text only for now; a deep
    link arrives with the store/deep-linking work. Pure message builder unit-tested (name present, no
    real-time claim, no upsell, sv localized) + a card test asserting the share call.
  - ℹ️ DB-backed content arrives with the seed + Supabase repo (T-055/T-145). On-device layout unverified.
- **T-060 · Depth-tier climb-by-play logic** — *Claude · M · `DEFERRED` (Director, 2026-08-11 — with T-053) · deps: T-059, T-053 · [GDD §8](GDD.md), [ECONOMY](ECONOMY.md)*
  - Free users unlock depth tiers by playing (spot/catch/help); Full Game unlocks all immediately.
    Progression, not paywall — verified for both states.
  - ⏸️ Deferred alongside T-053: the unlock logic is only meaningful once depth content exists.

---
---

# E5 — Notification Engine (production)
**Phase:** P2 · **Goal:** the heart — a server-side scheduled engine sampling real per-cell
per-month probabilities, honest and fully tunable ([TSD §4](TSD.md)).

## F5.1 — Engine
- **T-061 · Resolve user cell + candidate set (season-gated)** — *Claude · M · `DONE` · deps: T-044, T-056 · [TSD §4](TSD.md)*
  - For each due user, resolve H3 cell and build candidates from `cell_species_month` for the
    current month where `is_active_window` (hard season gate).
  - ✅ `lib/presence.ts`: `candidatesForMonth(presence, month, collectedIds)` applies the hard
    season gate (`activeMonths.includes(month)`) and dedupes against the collection. Consumes
    `RegionPresence` (live `species_presence`); region is the interim for the per-H3 cell, so
    swapping in `cell_species_month` later is a data change, not a code change. Pure + unit-tested.
- **T-062 · Weighted sampling + dedupe** — *Claude · M · `DONE` · deps: T-061 · [TSD §4](TSD.md)*
  - Weight `w = presence_prob × rarity_flavor`; dedupe against collection; sample one.
  - `rarity_flavor` documented as observation-frequency, phrased honestly in copy.
  - ✅ `lib/presenceNotification.ts`: `selectFromPresence` runs the T-061 candidate resolver then
    weighted-samples one row. Weight `w = 1 + log10(1 + occurrences)` — a dampened presence weight:
    more-observed species surface more, but log-compression keeps the long tail in play (not "all
    sparrows"), and the `+1` floor lets active-but-unquantified species still be picked. Flavour is
    observation-frequency (honest copy, inv. #1). Injectable `Rng` for deterministic tests.
- **T-063 · Cadence, quiet hours, prefs + delivery logging** — *Claude · M · `DONE` (wired by T-201) · deps: T-062, T-032 · [TSD §4](TSD.md)*
  - Frequency cap, quiet hours, notif prefs respected; every send logged
    (delivered/opened/collected) for analytics.
  - ✅ `lib/notificationEngine.ts`: `decideNotification(user)` composes the tested parts into one
    decision — master opt-in → cadence/quiet-hours gate (T-131) → season-gated weighted selection
    (T-062). Cadence runs before selection so a blocked user costs no candidate work. `SkipReason`
    surfaces exactly why a cycle sent nothing. `recordDelivery` emits `notification_delivered` for
    the funnel (consent gating stays the tracker's concern). Pure/clock-free; deterministic `Rng`.
  - ✅ Runs in the `send-notifications` Edge Function (T-201); every send is persisted to
    `notification_log`, which is also what the cadence caps are computed from. Opened/collected
    events are the app-side funnel (T-031 deep link).
- **T-064 · Schedule via pg_cron → Edge Function** — *Claude · S · `DONE` (by T-201) · deps: T-063, T-017 · [TSD §4](TSD.md)*
  - Engine runs on schedule server-side; no client dependency; observable/retryable.
  - ✅ pg_cron job `send-notifications` (`7 * * * *`) → `pg_net` → Edge Function. Observable in
    `net._http_response` (status + JSON summary per run); retry is built in — send slots are
    at-or-after, so a failed hour self-heals the next.

## F5.2 — Honesty & Tuning
- **T-065 · Config-driven tuning levers** — *Claude · S · `DONE` · deps: T-062 · [TSD §4](TSD.md)*
  - ✅ `lib/tuning.ts`: `NotificationTuning` + `DEFAULT_TUNING` centralize the TSD §4 levers —
    the rarity-band flavour curve, the presence-weight `base`/`scale`, and the cadence-per-day cap.
    Both selection paths (`notification.ts`, `presenceNotification.ts`) thread an optional tuning
    arg (default `DEFAULT_TUNING`), so the prototype can tune the *feel* without redeploys — a
    config change, not a code change. Tests prove overrides re-shape both curves.
  - Cadence, cell resolution, rarity curve, active-window strictness all config, not hardcoded.
- **T-066 · Copy-rule enforcement** — *Claude · XS · `DONE` · deps: — · [GDD §3](GDD.md), [USER-FLOWS](USER-FLOWS.md)*
  - ✅ `lib/contentHonesty.ts` is the single source of truth for banned real-time-presence phrases
    (en + sv); `findRealtimeClaims`/`isHonest`. `contentHonesty.test.ts` enforces it across **every**
    species content field (en + sv) **and** every UI catalog string in both locales — 436 checks,
    so no copy can overclaim presence without failing the build (invariant #1). The honesty
    disclaimer (`thisWeek.honesty`), which quotes the phrase to disclaim it, is the one documented
    exemption. Deps relaxed: the check runs on existing content now (didn't need T-059/T-063).

---
---

# E6 — Caught Tier — Map & Minigames (production)
**Phase:** P2 · **Goal:** the opt-in active tier that the Full Game sells. Real habitat map,
proximity gating, per-category minigames with genuine game feel, and server-side free-catch
enforcement ([GDD §4](GDD.md), [USER-FLOWS §6](USER-FLOWS.md)).

## F6.1 — Map & Proximity
- **T-067 · MapLibre catch-spot map** — *Claude · M · `IN-PROGRESS` (built; needs the next native build + a device check) · deps: T-048 · [TSD §1,§5](TSD.md), [USER-FLOWS §6](USER-FLOWS.md)*
  - MapLibre map with free tiles shows the user and nearby (public-land) habitat spots for the
    target species; OSM attribution visible.
  - ✅ **Built (2026-10-30):**
    - `@maplibre/maplibre-react-native` is pinned at **11.5.0**: four weeks old, rather than the
      11.5.1 released the day before. Its Expo plugin is in app.json; `@types/geojson` is pinned.
    - `components/SpotMap.tsx` sits on the Catch spot screen:
      - **OpenFreeMap** tiles, free and keyless (invariant #7), OSM-based, with the attribution
        built into the style (T-008);
      - the phone's own location dot; suitable spots as green dots and the chosen one larger;
      - **tap a dot to pick that spot**, and distance and directions follow it.
    - Only the nearest 150 spots are drawn, so a big county does not ship thousands of points.
    - `lib/spotMap.ts` (6 tests) builds the GeoJSON ([lon, lat]), picks the nearest spots and
      handles the chosen-spot measurement (`catchSpotView(…, chosenId)`, which ignores a choice
      that does not suit the species).
    - **Native-safe:** the module is required only when `TurboModuleRegistry.get('MLRNNetworkModule')`
      exists. Today's dev build and Jest get no map and the same working screen (tested).
    - ⚠️ The native rendering cannot be tested in Jest. It needs the next EAS build (the same one
      purchases need) and a check on a phone.
- **T-068 · Proximity gating & states** — *Claude · M · `DONE` (the map view itself is T-067) · deps: T-067 · [USER-FLOWS §6](USER-FLOWS.md)*
  - ✅ `lib/proximity.ts` (9 tests): `haversineMeters`, `nearestSpot`, and `proximityState` →
    `in-range` / `too-far` / `no-spots` / `gps-off` against a configurable catch radius
    (`DEFAULT_CATCH_RANGE_M = 100`). Remaining: the MapLibre map + wiring the state to the catch
    CTA — depends on real catch spots (T-048, E3) and the map screen (T-067).
  - ✅ **Catching now means going there (2026-10-30):**
    - The species card's catch button opens the **Catch spot** screen
      (`components/CatchSpotScreen.tsx`, 8 tests). It shows the nearest designated public place
      that suits the species (habitat from T-047; a pike only ever gets water), its distance, and
      **Directions**, which hands the walk to the phone's maps app with the *destination only*.
    - **Catch** unlocks within 100 m (`DEFAULT_CATCH_RANGE_M`). "I'm here, check again" takes a
      fresh fix after walking there. A safety line and the OSM credit are always shown.
    - `lib/catchSpots.ts` (14 tests): habitat-filtered nearest spot and `catchSpotView` states
      (in-range, too-far, no-spots, gps-off, unmapped). The source reads a county past the
      1,000-row cap, in id order.
    - `components/useCatchSpot.ts` (4 tests): spots cache first, then the server. The cache
      (`lib/catchSpotStore.ts`) means it **works offline in the forest**.
    - **Privacy:** the position never leaves the phone. The app downloads the county's public spots
      and measures locally; no query carries a position.
    - **Unmapped county:** if a county has no spots loaded at all, it says so and lets the user catch
      from anywhere, rather than blocking catching on our missing data. Today that is every county
      until the first load (T-048).
    - App: catching follows the county being viewed; the free-catch check runs at the Catch button.
      Without a backend (preview) catching works as before.

## F6.2 — Per-Category Minigames
Each category gets a distinct one-thumb, 10–20s minigame; species within a category reskin the
same mechanic ([GDD §4](GDD.md)).

- **T-069 · Minigame framework + bird (timing)** — *Claude · L · `DONE` · deps: T-033 · [GDD §4](GDD.md)*
  - ✅ Shared component contract (`components/minigame/types.ts`: `MinigameProps`/`MinigameOutcome`)
    + `MinigameShell` (dark stage, instruction/hint, cancel, win-lose result screen) + a
    `CatchMinigame` dispatcher keyed by `species.category` (fungus reskins plant). The catch flow
    (App.tsx) passes `category` and one identical callback set; it never learns the mechanic table.
  - ✅ Bird timing graduated onto the shell/contract; grade copy comes from a new tested core
    (`lib/minigame/grade.ts`, `gradeFromScore` — 4 tests). Built on plain RN primitives
    (setInterval + Pressable/PanResponder), **no new deps** (consistent with the shipped bird
    game and the "no new dependencies" rule; reanimated deferred, not required for feel yet).
  - ⚠️ Animation/layout not device-verified; scoring + grade mapping are unit-tested.
- **T-070 · Fish minigame (rhythm & tension)** — *Claude · M · `DONE` · deps: T-069 · [GDD §4](GDD.md)*
  - ✅ `lib/minigame/rhythm.ts` (5 tests): `evaluateRhythm(inZoneTicks, totalTicks)` — land the
    catch by holding the line in the sweet zone for ~60% of the fight.
  - ✅ `components/minigame/FishReelMinigame.tsx`: press-and-hold reels a sweet-zone band up, gravity
    sinks it; a fish drifts on a deterministic sine; each tick samples in-zone → `evaluateRhythm`. ⚠️ not device-verified.
- **T-071 · Insect minigame (trace)** — *Claude · M · `DONE` · deps: T-069 · [GDD §4](GDD.md)*
  - ✅ `lib/minigame/trace.ts` (5 tests): `evaluateTrace(distances)` — follow the flight path;
    a break is a sample past tolerance, forgiven up to an allowance.
  - ✅ `components/minigame/TraceMinigame.tsx`: PanResponder tracks the finger; a butterfly flies a
    deterministic figure-eight; per-tick finger↔target distance → `evaluateTrace`. ⚠️ not device-verified.
- **T-072 · Mammal minigame (stealth)** — *Claude · M · `DONE` · deps: T-069 · [GDD §4](GDD.md)*
  - ✅ `lib/minigame/stealth.ts` (4 tests): `evaluateStealth(ticks)` — advance on safe ticks,
    spotted if moving while alert, land by reaching the required progress.
  - ✅ `components/minigame/StealthMinigame.tsx`: hold to creep, release to freeze; a telegraphed
    calm→warn→alert cycle; per-tick {moving, alert} → `evaluateStealth`. ⚠️ not device-verified.
- **T-073 · Plant/fungus minigame (spot & frame)** — *Claude · M · `DONE` · deps: T-069 · [GDD §4](GDD.md)*
  - ✅ `lib/minigame/frame.ts` (4 tests): `evaluateFrame(distanceFromCenter, targetRadius)` —
    accuracy falls off linearly from the subject centre; land it above the threshold.
  - ✅ `components/minigame/FrameMinigame.tsx`: drag a reticle onto the subject among decoy
    plants, then capture; reticle↔subject distance → `evaluateFrame`. ⚠️ not device-verified.

## F6.3 — Catch Resolution & Entitlement
- **T-074 · Caught resolution + prime bonus + contextual protect tip** — *Claude · M · `DONE` (2026-10-30) · deps: T-069, T-052 · [GDD §4,§5](GDD.md), [USER-FLOWS §6](USER-FLOWS.md)*
  - Success writes Caught; **prime bonus** if within the active window; the "killer moment"
    contextual protect tip fires in-habitat, in-season.
  - ✅ **Done (2026-10-30).** Each acceptance point, with where it is met:
    - **Success writes Caught:** `collection.markCaught`, behind the server-side free-catch
      limit (T-200).
    - **Prime bonus within the active window:** `isPrimeCatch` is stored with the catch
      (`collection.prime_bonus`) and now also shown on the success screen ("✨ Prime catch:
      found in its season", en + sv). It is a quiet line on a delight moment, with no upsell
      (invariant #4).
    - **Protect tip in-habitat, in-season:** `ProtectTip` shows the species' protect content
      and the follow-local-law line after every catch. Since T-068 a catch happens at a public
      spot that suits the species' habitat, within 100 m. The one exception is a county with no
      spots loaded, which says so.
    - 2 tests.
  - Deps: T-069 is DONE. T-052 (give/protect authoring) has no status of its own, but the
    protect content it describes ships for the whole catalogue through the content pipeline
    (T-210, verified live). ProtectTip shows the catch without a tip if a species has no content.
- **T-075 · Server-side free-catch enforcement (3/season)** — *Claude · M · `DONE` (via T-200, verified live 2026-10-28) · deps: T-056, T-074 · [ECONOMY](ECONOMY.md), [TSD §5b](TSD.md)*
  - An Edge Function checks `full_game` entitlement OR `free_catches_used < 3` for the current
    `free_catch_season` **before** writing `caught_at`. Client only displays the counter;
    counter resets on season rollover. **Not client-trusted** — verified by test.
  - ✅ **Done by T-200 (applied + verified live 2026-10-28), recorded 2026-10-30.** Each
    criterion, with where it is met:
    - **Checked before `caught_at` is written:** trigger `collection_enforce_free_catch`
      (migration `20261029000001`) on `collection`, the only path catches take. A 4th new catch
      in a season raises `free_catch_limit`.
    - **`full_game` OR `free_catches_used < 3`:** `profiles.full_game` is server-derived (T-217,
      including Family members, T-102), and users have no column grant on it or on the
      counter.
    - **Season rollover:** the season comes from the server clock (`public.season_key`,
      Stockholm time), never the client's `caught_at`, so backdating cannot reuse an old
      allowance.
    - **Client only displays:** `freeCatchStateFrom` derives the count from the collection. A
      refusal un-catches the species locally (`CatchRefusedError`).
    - **Verified by test:** `test_free_catch_limit.py`, plus the live checks in
      `pipeline/db/verify.py`.
  - Built as a database trigger rather than the Edge Function this task described. Every catch
    already reaches the database through `collection` under RLS, so a trigger there cannot be
    bypassed. An Edge Function would be a second door that something could skip.

---
---

# E7 — Helped Tier — Mission (production)
**Phase:** P2 · **Goal:** the light, honor-system stewardship tier — one tap plus genuinely
useful info, never a chore ([GDD §5](GDD.md), [USER-FLOWS §7](USER-FLOWS.md)).

## F7.1 — Pledge Flow
- **T-076 · Give/Protect pledge screen** — *Claude · M · `DONE` · deps: T-052, T-059 · [USER-FLOWS §7](USER-FLOWS.md)*
  - ✅ First Phase-2 feature after the gate: the **Helped tier** is now wired into the app,
    completing the three-tier loop (Spotted → Caught → Helped). The species card shows give +
    protect ("why it matters", knowledge-first) each with a one-tap **"✓ I'll do this"** pledge
    (`onPledge`) → `collection.help(kind)` marks Helped and shows `PledgeConfirm` — a clean
    honor-system confirmation with the standing follow-local-law line and **no upsell/ads**
    (invariant #4). `useCollection` gained `help()`. ⚠️ On-device layout not visually verified.
- **T-077 · pledges table + impact feed** — *Claude · S · `DONE` (pledges = Helped collection records; totals via T-081) · deps: T-076, T-056 · [TSD §3](TSD.md), [GDD §7](GDD.md)*
  - ✅ Pledges are recorded as Helped collection records (`helped_at` / `helped_kind`), persisted
    via the Supabase store (T-027) with owner RLS; the impact aggregation (`lib/impact.ts`, T-128)
    already derives give/protect/helped counts from them — no proof required, no upsell on the
    moment. Remaining: a dedicated `pledges`/`impact_counters` surface + community feed (T-081).
  - ✅ **Done (2026-10-30), by design rather than with a new table.** A pledge is a Helped
    record on `collection` (`helped_at` / `helped_kind`), under owner RLS.
    - The personal impact view reads it (`lib/impact.ts`).
    - So do the community totals: `public.community_impact()`, T-081, applied + verified live
      2026-10-29.
    - A separate `pledges` table would be a second copy of the same fact that could drift from
      it. The reasoning is recorded in T-081: revisit past ~1M collection rows.
    - The "impact feed" is the Impact screen (T-081). A social feed of other people's pledges is
      the local social layer (T-108, v2).

---
---

# E8 — Retention & Engagement
**Phase:** P2 · **Goal:** keep the app alive beyond the passive drip, which saturates
([GDD §7](GDD.md)). The pull surface is the priority lever; the rest layer on.

## F8.1 — This Week (production)
- **T-078 · "Active this week" (production)** — *Claude · M · `DONE` (wired + re-ordered by T-207) · deps: T-044, T-057 · [USER-FLOWS §3](USER-FLOWS.md), [TSD §4b](TSD.md)*
  - Real query on `cell_species_month`; ordered new-first then rarity; works without
    notifications; quiet-week and location-off states.
  - ✅ `lib/thisWeekProduction.ts`: `thisWeekFromPresence(presence, month, collected)` reads live
    `species_presence` (region is the interim for the per-cell query), season-gates, and orders
    new-first then rarer-first (observation count as rarity flavour — fewer occurrences ranks
    earlier). The two empty states are first-class result variants (`location-off` when no region
    resolves, `quiet` when nothing is active) so the screen never infers them from an empty array.
    Notification-independent (pure read). 6 tests.

## F8.2 — Seasonal & Events
- **T-079 · Seasonal window handling** — *Claude · M · `DONE` · deps: T-044 · [GDD §7](GDD.md)*
  - Migrants only catchable when genuinely passing through; season is a hard constraint.
  - ✅ `lib/seasonalWindow.ts`: `catchableThisMonth`/`isInSeason` is the hard catch-time gate — a
    migrant not currently in-window can't be caught even at a habitat spot. `seasonWindow` also
    classifies migrant vs resident (window ≤ `MIGRANT_MAX_WINDOW_MONTHS`) and returns
    `monthsUntilOpen` (year-boundary-wrapping) so copy can say "expected back around <month>"
    honestly rather than implying presence (invariant #1). Windows come from region `activeMonths`
    (interim for T-044's per-cell windows — a data swap, not a code change). 7 tests.
- **T-080 · Live events** — *Claude · M · `DONE` (prototype windows; real-data windows with E3) · deps: T-079 · [GDD §7](GDD.md)*
  - ✅ `lib/liveEvents.ts` (3 tests): `KRONOBERG_EVENTS` (first-swift-of-spring, salmon run,
    mushroom bloom, first frost) with honest month windows; `activeEvents(date)`/`isEventActive`.
  - ✅ **Surfaced on This Week**: `components/liveEventVisual.ts` maps each event id → emoji + i18n
    name/blurb keys; `ThisWeekScreen` renders a "Happening this season" strip (as the list header)
    showing only events genuinely under way — nothing out of season. Copy is honesty-safe (no
    "here right now") and i18n (en+sv). `liveEventVisual.test.ts` (2 tests) asserts every event id
    has a visual entry and points at real i18n keys.
  - ⚠️ On-device layout not visually verified. Real-data event windows replace the hardcoded
    Kronoberg set with E3 (T-079/T-044).

## F8.3 — Impact & Badges
- **T-081 · Collective impact counters** — *Claude · M · `DONE` (community totals applied + verified live 2026-10-29) · deps: T-077 · [GDD §7](GDD.md), [USER-FLOWS §6](USER-FLOWS.md)*
  - ✅ `components/ImpactScreen.tsx` (2 tests) shows the help the user has pledged this season —
    species helped / give / protect counts from the tested `lib/impact.ts` `impactSummary`. Honest by
    construction (invariant #1): counts only real pledges, and shows a plain "community totals coming"
    note rather than a fabricated figure. No upsell (invariant #4). i18n en+sv. Reached from the
    Almanac (T-058).
  - ⏳ Remaining (server): **community totals** ("4,200 nest boxes this spring") from
    `impact_counters` refreshed by cron (needs T-077 table + pg_cron), then swap the note for the real
    aggregate. Shareable once the community number is real.
  - ✅ **Community totals (2026-10-29):**
    - `public.community_impact()` (migration `20261029000005`) is one aggregate over the Helped
      rows of `collection` for the server's current season. It returns helpers, pledges, give and
      protect. SECURITY DEFINER because collection RLS is owner-only; it returns counts, never
      rows. Executable by anon + authenticated.
    - **No `impact_counters` table + cron:** at MVP scale the scan is milliseconds, and a counter
      table is a second copy that can drift from the rows it counts. Revisit past ~1M collection
      rows, starting with an index on `helped_at` and a season range predicate.
    - App: `lib/communityImpact.ts` (parse, `COMMUNITY_MIN_HELPERS = 3` threshold, supabase
      source) and `components/useCommunityImpact.ts`. The totals are read only while the Impact
      screen is open.
    - The screen shows "This season, N people pledged M actions for wildlife: X give, Y protect"
      (en + sv). Below 3 helpers, or when the read fails, it keeps the honest "coming" note.
    - Tests: 14 app tests; 3 live checks in `verify.py` (a pledge made today is counted, anon can
      read the totals, anon still reads no collection rows); a verdict test for a leak.
  - Not built: the per-species line "You + N others helped swifts this spring" (USER-FLOWS §4).
    It would be the same aggregate filtered to one species.
  - ✅ **Applied + verified live:** db-migrate run 40838848358 applied it. The verify run
    40838913042 passed all 25 checks, rolled back. Live today: `2026-autumn`, 0 pledges, so the
    screen correctly shows the note until 3 people are helping.
- **T-082 · Badges & completion** — *Claude · M · `DONE` (category + spotted/helped milestones; season/habitat need E3) · deps: T-057 · [GDD §8](GDD.md)*
  - ✅ `components/BadgesScreen.tsx` (3 tests) renders the full badge set — earned ones lit, the rest
    as locked goals with a "{earned} of {total} earned" line — over the tested earn rules in
    `lib/badges.ts` (category completion + spotted 10/25/50 + helped 1/5/10). Labels are i18n en+sv;
    no upsell (invariant #4). Season/habitat badges arrive with the real data layer (E3).
  - ℹ️ Reached from the Almanac (T-058). On-device layout not visually verified.

---
---

# E9 — Monetization
**Phase:** P2 · **Goal:** the single clean purchase decision — Full Game $9.99, no ads, no
subscription ([ECONOMY](ECONOMY.md)). Free-catch limit is the only conversion nudge.

## F9.1 — RevenueCat & Store
- **T-083 · RevenueCat SDK + entitlement sync** — *Claude · M · `IN-PROGRESS` (server read + cache done; RevenueCat SDK pending, needs T-004) · deps: T-004, T-056 · [ECONOMY](ECONOMY.md), [TSD §1,§3](TSD.md)*
  - ✅ `lib/entitlement.ts` (3 tests): `FULL_GAME_ENTITLEMENT` + `resolveEntitlements(activeIds)`
    → `{ fullGame }`, the single source of truth the app already consumes (depth tiers T-138,
    free-catch T-113). Remaining (needs the RevenueCat account, T-004): the SDK integration that
    produces the active-entitlement ids and mirrors `full_game` to Supabase.
  - ✅ **The app reads entitlements from the server (2026-10-29).** Since T-217, the database is
    the authority, so the app no longer asks the store what is owned. It does not need to
    "mirror" anything either: the webhook writes, the app reads.
    - `SupabaseEntitlementSource` reads `profiles.full_game` and the active `entitlements` rows.
      `full_game` is the only place Family membership shows, because a member bought nothing.
      `resolveEntitlements` gives `{fullGame, family, allRegions, regions[]}`.
    - `AsyncStorageEntitlementStore` keeps the last answer, so a paying user is not shown the
      limit while offline outdoors. A corrupt cache decays to locked, and account deletion
      clears it. The database trigger enforces the limit regardless (T-200).
    - `useEntitlements` shows the cache at once, then the server's answer, on launch, on every
      return to the foreground, and on demand.
    - App: `freeCatchStateFrom(…, entitlements.fullGame)`. A Full Game owner or Family member
      now sees unlimited catching instead of a hardcoded `false`.
    - 14 new tests.
  - Remaining, needs T-004: the RevenueCat SDK, configured with `appUserID` = the Supabase user
    id so webhook events name the account, plus the purchase and restore calls (T-084/T-085).
- **T-217 · Entitlements are granted by the server (RevenueCat webhook)** — *Claude + Director · M · `IN-PROGRESS` (applied + verified live + deployed; webhook secret + RevenueCat = Director, T-004) · deps: T-200 · [ECONOMY](ECONOMY.md), [TSD §3](TSD.md)*
  - `profiles.full_game` is server-only since T-200, and the free-catch trigger already honours it.
    Nothing sets it yet.
  - An Edge Function receives RevenueCat webhooks (purchase, refund/cancel, transfer),
    authenticated by a shared secret header, and sets or clears the entitlement on the user's
    profile. The app's RevenueCat user id is the Supabase user id.
  - Family (T-102) needs this, because a member's entitlement must come from the buyer's
    server-side purchase, not from the member's own store account.
  - Director: set the webhook URL and secret in RevenueCat once T-004 exists.
  - ✅ **Built (2026-10-29):**
    - `lib/revenuecatEvents.ts` (12 tests) turns a webhook body into grant/revoke changes.
      - Purchases grant. A refund (CANCELLATION of a one-time product) or EXPIRATION revokes.
      - TRANSFER revokes from the old account and grants to the new one.
      - It drops unknown entitlement ids, anonymous `$RCAnonymousID`s and malformed bodies.
      - `secretMatches` is a constant-time bearer check that fails closed when no secret is set.
    - Migration `20261029000006_entitlements.sql`:
      - `entitlements` table: owner-readable, never client-writable.
      - `set_entitlement(…)` is service-role only. It applies a change only if it is **newer**
        than the row, so RevenueCat's retries and out-of-order deliveries are harmless. It skips
        unknown (deleted) users.
      - `profiles.full_game` is *derived* from the rows: Full Game or Family grants it.
    - `supabase/functions/revenuecat-webhook`: I/O only, deployed by `deploy-functions.yml`
      (now a loop over both functions). It returns 200 for ignored events so they are not
      retried, and 500 on database failure so they are.
    - `verify.py` gains 9 rolled-back live checks:
      - a purchase grants the Full Game, a late older event changes nothing, a refund revokes,
        and Family grants;
      - **with the Full Game a 4th catch is accepted** (the T-200 trigger, end to end);
      - a user cannot call `set_entitlement` or write the table, but can read their own rows.
  - ⏳ Director, once RevenueCat exists (T-004):
    - generate a long random secret and add it as the Supabase function secret
      `REVENUECAT_WEBHOOK_SECRET`;
    - in RevenueCat → Integrations → Webhooks, set the URL
      `https://subjdoiicfmiimtvlzsg.supabase.co/functions/v1/revenuecat-webhook` and the
      Authorization header `Bearer <that secret>`;
    - create the entitlements `full_game`, `family`, `all_regions` and `region_SWE_<n>_1`.
  - ✅ **Live (2026-10-29):**
    - db-migrate run 40871726380 applied it, and `revenuecat-webhook` is deployed (run
      40871717403).
    - The verify run 40875336294 passed all 34 checks, rolled back.
    - The first verify run failed 3 checks, all from a test bug: each one read `full_game` in the
      same statement as the write, so it saw the snapshot from before the write. Fixed by making
      call and check separate statements.
    - Until the secret exists the webhook answers 403 to everyone, by design. The task stays
      IN-PROGRESS until a real sandbox purchase flows through, which needs T-004.
- **T-084 · Full Game product + purchase flow** — *Claude + Director · M · `IN-PROGRESS` (purchase layer built; sandbox purchase pending Play Console setup, see docs/launch/PAYMENTS-SETUP.md) · deps: T-083 · [ECONOMY](ECONOMY.md)*
  - **$4.99 / 49 SEK** one-time product (price set by the Director 2026-10-29, was $9.99; see
    ECONOMY.md for the trade-off) purchasable on both stores (sandbox verified); unlocks unlimited
    catching + all depth tiers + full home region.
  - ✅ **Purchase layer (2026-10-29):**
    - `react-native-purchases` is pinned at **10.14.0**: two weeks old, on the stable 10.x line,
      rather than the 11.0.0 major released the day before.
    - `lib/purchases.ts`, `RevenueCatPurchaseGateway` (8 tests):
      - configures once, with `appUserID` = the Supabase user id, so webhook events name the
        account;
      - lists `full_game` + `family` with the **store's own localized price string**;
      - buy, where a user backing out is `cancelled`, not an error; restore.
    - The native module only exists in builds made after this dependency. `loadRevenueCat()`
      requires it lazily and probes `NativeModules.RNPurchases`, so older dev builds and Jest keep
      working, with purchases simply unavailable.
    - Key: `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` (public `goog_` key) in `.env.local`, and as an
      EAS env var for cloud builds.
- **T-085 · Store screen (Full Game + Family, no dark patterns)** — *Claude · S · `DONE` (sandbox check rides on T-084) · deps: T-084 · [USER-FLOWS §8](USER-FLOWS.md)*
  - One Full Game card; "you've felt the catch — this makes it unlimited"; "✓ mission always
    free" and "✓ No ads. Ever." reassurance; **no** timers/urgency.
  - ✅ **Built (2026-10-29):** `components/StoreScreen.tsx` (6 tests).
    - Two cards, Full Game and Family, with the **store's localized price**. An owned product shows
      "✓ Unlocked" and no buy button; ownership comes from the server, not the SDK.
    - Restore purchases. The mission-is-free and no-ads reassurances always show.
    - Backing out of the store dialog shows nothing. A real failure says "If you were charged,
      tap Restore purchases", never "you haven't been charged", which cannot be promised.
    - A build without the native module says purchases aren't available yet.
    - Reached from the **out-of-free-catches sheet**, whose CTA now opens the Store (the one sales
      signal), and from **Settings → Full Game & Family**. Never from a delight moment.
    - After a purchase or restore the app re-reads entitlements at 0, 2, 6 and 15 s, because the
      webhook usually lands within seconds but not instantly.
- **T-086 · Restore purchases** — *Claude · XS · `IN-PROGRESS` (built + tested; device check needs T-004) · deps: T-083 · [USER-FLOWS §8](USER-FLOWS.md)*
  - Restore works across reinstall/devices tied to the account.
  - ✅ **Built (2026-10-30). Device check waits on the Play setup (T-004).**
    - Store → "Restore purchases" calls RevenueCat `restorePurchases`, then re-reads entitlements
      on the same back-off as a purchase (`AFTER_PURCHASE_REREAD_MS`).
    - Same account (email linked, T-133): nothing moves, and the re-read shows it.
    - New anonymous account after a reinstall: RevenueCat sends a TRANSFER, and the webhook
      revokes the entitlement from the old account and grants it to the new one (T-217,
      tested). A Family owner's household follows, because a member's Full Game is derived
      from the owner.
    - This needs RevenueCat's restore behaviour set to "Transfer to new App User ID", now a step
      in docs/launch/PAYMENTS-SETUP.md (Part G.3).
    - 2 tests added: re-read after a restore; a failed restore shows the error and re-reads
      nothing.
  - **To close:** on the internal-testing build, buy, uninstall, reinstall without an email,
    then Restore → ✓ Unlocked.

## F9.2 — Conversion Funnel
- **T-087 · Out-of-free-catches sheet + funnel analytics** — *Claude · S · `DONE` · deps: T-075, T-085, T-035 · [ECONOMY](ECONOMY.md)*
  - Gentle "3 free catches used — unlimited with Full Game" sheet; PostHog tracks the taste
    funnel (used-all-3 → purchased), the key economy metric.
  - ✅ **Done (2026-10-31).** The sheet itself shipped with T-034/T-085; its button opens the Store.
    This adds the measurement:
    - Events: `paywall_shown` (now actually sent), `store_opened {source: paywall | settings |
      catch_spot}`, and `purchase_started / completed / cancelled / failed {sku}`. All anonymous,
      product ids only, and sent only with analytics consent (`ConsentGatedTracker`).
    - `TrackingPurchaseGateway` wraps the purchase layer, so the Store and Counties screens report
      the same steps with no per-screen code. Errors still reach the screen.
    - `salesFunnel(events)` returns out of catches → store opened (from the sheet) → purchase
      started → **Full Game or Family bought**, plus the conversion. County packs and store visits
      from elsewhere are other journeys and are left out.
    - 6 tests (`lib/salesFunnel.test.ts`). PostHog builds the same funnel per person once its key
      is set (T-005/T-035).

---
---

# E10 — Privacy, Compliance & Account
**Phase:** P2 · **Goal:** build the GDPR/GDPR-K obligations in as first-class features, not
manual ops ([PRIVACY-COMPLIANCE](PRIVACY-COMPLIANCE.md)). **Blocks public launch.**

## F10.1 — Consent & Age-Gate
- **T-088 · Granular consent (no pre-ticked boxes)** — *Claude · M · `DONE` (2026-10-30; server copy dropped on purpose, see note) · deps: T-018 · [PRIVACY §2](PRIVACY-COMPLIANCE.md), [USER-FLOWS §1](USER-FLOWS.md)*
  - ✅ `lib/consent.ts` (5 tests): `ConsentState` for location/notifications/analytics, all
    defaulting **off** (no pre-ticked boxes); `grant`/`revoke`/`setConsent`/`hasConsent`, immutable.
    **No `ads` consent kind** (no ads — invariant #3). ✅ **UI:** the Settings screen has the three
    granular toggles (defaulting off) with the "you choose / no ads" hint.
  - ✅ **Persistence** `lib/consentStore.ts` (8 tests): pure `parseConsent`/`serializeConsent`
    (only a literal `true` grants — corrupt/missing/non-true decays to OFF, so "no pre-ticked boxes"
    survives bad data) + in-memory and `AsyncStorage` stores (mirrors the collectionStore seam).
    App rehydrates consent on launch and saves on every toggle, so choices survive a restart.
  - ✅ **Feature gate confirmed wired:** `useTracker` wraps the delegate in `ConsentGatedTracker`, so
    no analytics event reaches PostHog before `analytics` consent is granted (invariant #6).
  - Remaining: sync consent to the Supabase **profile** (pairs with the export/delete flows,
    T-092/T-093); location/notification consent already mirror their OS-permission results.
  - ✅ **Done (2026-10-30). The "sync consent to the profile" step was dropped on purpose.**
    - Each consent's server-side effect is already enforced where server data exists:
      - **Notifications:** revoking deletes the user's `push_devices` rows
        (`syncPushRegistration`, `wanted=false`), and the sender only targets registered
        devices.
      - **Analytics:** `ConsentGatedTracker` stops every event before it leaves the phone.
      - **Location:** nothing is sent (T-091).
    - A server copy of the toggles would add personal data with no use: data minimisation,
      PRIVACY §1. The export already includes the consent state (T-092).
    - ❓ **For the legal reviewer (T-095 batch):** does GDPR Art. 7(1), being able to *show*
      that consent was given, call for a consent log, for analytics in particular? If yes,
      that is a small new task (a timestamped grant/revoke row, analytics only).
- **T-089 · Age-gate (GDPR-K, Sweden 13)** — *Claude · S · `DONE` (birth-year step + restricted routing; on-device layout unverified) · deps: T-088 · [PRIVACY §3](PRIVACY-COMPLIANCE.md), [USER-FLOWS §1](USER-FLOWS.md)*
  - ✅ `lib/ageGate.ts` (4 tests): birth-**year**-only gate (data minimization), `DIGITAL_CONSENT_AGE_SE = 13`,
    `agePath()` → `full` | `restricted` for the minimal-data path.
  - ✅ **Onboarding step** `components/onboarding/AgeGateStep.tsx` (3 tests) — a birth-**year** input
    (digits-only, 4 max, plausible-range validated; Continue inert until valid). Inserted in the step
    machine (`lib/onboarding.ts`) right after `welcome`, **before** any permission ask or the first
    Spotted, so age is established before data processing (GDPR-K). i18n en+sv.
  - ✅ **Restricted routing** = the minimal-data path the doc calls for (kids-mode proper is v2,
    PRIVACY §3): under-13 → **analytics is never offered** — the Settings toggle is removed (not just
    defaulted off) and `toggleConsent` refuses to enable `analytics`, so no behavioural data on minors.
    No one is blocked (general-audience positioning). App flow test drives a minor through onboarding
    and asserts the analytics opt-in is withheld.

## F10.2 — Location Minimization & Hometown
- **T-090 · Hometown GPS-derive-once + discard coordinates** — *Claude · M · `DONE` · deps: T-088 · [PRIVACY §1](PRIVACY-COMPLIANCE.md), [ECONOMY](ECONOMY.md), [USER-FLOWS §1](USER-FLOWS.md)*
  - Device location resolved once to a region; **coordinates discarded**, only `home_region_id`
    stored; hometown locked (support-only change). No manual picker.
  - Location-denied → preview mode; hometown set on first grant.
  - ✅ **On-device lookup** (`lib/hometown.ts`): one Balanced-accuracy fix → ray-casting against
    bundled outlines of all 21 counties (`lib/geo/swedishCounties.ts`, ~128 KB, 8,036 points). The
    fix never leaves the phone; a reverse-geocoding API was rejected for sending it to a third party.
  - ✅ **Outlines are Natural Earth (public domain), not GADM** — GADM's licence forbids commercial
    use. Joined to the GADM ids by name in `pipeline/geo/county_shapes.py`; the build fails unless
    all 21 join one-to-one ("Orebro" → Örebro is the case that proves the folding).
  - ✅ **Nearest-county fallback within 15 km** for islands the 1:10m outlines leave out. Measured:
    10 km lost Landsort and Sandskär; 20 km pulled Kastrup and Dragør (Denmark) into Skåne. Tests
    pin one real town per county, the outer islands, and Oslo / Copenhagen / Kastrup / Helsinki → null.
  - ✅ **Locked** (`lib/hometownStore.ts`): the first county stored wins; a later fix only reads it
    back. Stores id + name only; an unknown or pre-T-090 id (`kronoberg`) is discarded on load.
  - ✅ Onboarding confirms the real county; denied / no fix / outside Sweden → preview mode. The
    app rehydrates the locked county on launch and sends it to `profiles.home_region`, so push
    notifications (T-201) now use the user's own county.
  - ⚠️ Outside Sweden currently means preview mode, not a "not here yet" path — that is **T-107**.
  - ⚠️ Tornio (FI) and Helsingør (DK) touch Sweden and resolve to Norrbotten / Skåne at any limit.
    Accepted: same species, and v1 is not marketed there.
- **T-091 · Cell-level location storage only** — *Claude · S · `DONE` (no position retained at all; county is the finest level, 2026-10-30) · deps: T-090 · [PRIVACY §1](PRIVACY-COMPLIANCE.md), [TSD §3](TSD.md)*
  - ✅ **H3 adopted (Director decision).** `lib/cell.ts` (5 tests) now uses **`h3-js`** — `cellKey`
    returns an H3 index at `DEFAULT_CELL_RESOLUTION = 8` (~0.74 km² hex), so only a coarse area is
    ever retained, never a precise point (PRIVACY §1). Same H3 system the pipeline's per-cell presence
    uses (TSD §3, T-043/T-044), so app + data cells line up; `cellResolution` exposes the grid level.
    `h3-js@4.5.0` is MIT + pure-JS (already in the approved stack). Tests: valid cell + resolution,
    a point reduces to its containing cell, distant points differ, opaque index, coarser buckets more.
  - ✅ **Jest fix (T-091):** h3-js' emscripten build calls `TextDecoder` on import, which jest-expo's
    winter runtime stubs and throws on — restored Node's `TextDecoder`/`TextEncoder` via a
    `setupFilesAfterEnv` (`jest.setup.js`; the preset left that unset, so it adds not clobbers).
  - Remaining: wire the runtime catch-location through `cellKey` (deferred with the catch/geo work).
  - ✅ **Done, more strictly than asked (2026-10-30).** The planned "catch location through
    `cellKey`" never became needed: the catch-spot design (T-068) keeps the position on the
    phone. What is stored, by whom:
    - **Server:** only `profiles.home_region`, a county. A catch row holds species and times
      (`COLLECTION_COLUMNS`), no position and no spot (checked for T-095). No query takes the
      user's position (T-048).
    - **Device:** the hometown (`{id, name}` of a county), the travel log (`county → time
      offered`, T-218), and the county's public catch spots (places, not the user).
    - **Fixes** are taken once, used, and dropped (`getLocationFixOnce`; the onboarding
      resolver; the T-218 travel check).
  - So nothing finer than a county is retained anywhere. `lib/cell.ts` (H3, res 8) stays for
    per-cell presence (T-043/T-044), the one future use that would need a cell.

## F10.3 — GDPR Rights
- **T-092 · Data export endpoint** — *Claude · M · `DONE` (reachable + produces the bundle; file-share later) · deps: T-056 · [PRIVACY §2](PRIVACY-COMPLIANCE.md), [USER-FLOWS §9](USER-FLOWS.md)*
  - ✅ `lib/dataExport.ts` (3 tests): `buildDataExport` → versioned, deterministic bundle
    (profile + consent + collection); `exportToJson`. ✅ **Settings → "Export my data"** opens
    `DataExportView` showing the full bundle as selectable JSON the user can copy — reachable
    anytime (invariant #6). Later: a file/share download and reading server-authoritative profile/
    consent once those persist.
- **T-093 · Account + data deletion** — *Claude + Director · M · `DONE` (deployed + verified live 2026-10-31) · deps: T-056 · [PRIVACY §2](PRIVACY-COMPLIANCE.md), [USER-FLOWS §9](USER-FLOWS.md)*
  - ✅ **Client flow** reachable from Settings at all times (invariant #6): a danger-styled
    "Delete account & data" row → `components/DeleteAccountConfirm.tsx` (4 tests) — an explicit,
    irreversible-delete confirmation (equal-weight Cancel, no dark patterns, retryable error on
    failure). i18n en+sv.
  - ✅ **Tested seam** `lib/accountDeletion.ts` (4 tests): pure `deleteAccount(gateway)` guards
    (signed-in → erase → local sign-out; failed erase is retryable and leaves the session intact;
    a post-erase sign-out failure is non-fatal) + `SupabaseDeletionGateway` (invokes the Edge
    Function, then `auth.signOut`). On success the app resets to a fresh, signed-out state.
  - ✅ **Edge Function written** `supabase/functions/delete-account/index.ts` — deletes the *calling*
    user (id from their own verified JWT, never the request body) via the service-role admin API; the
    `ON DELETE CASCADE` on `collection`/`profiles` wipes their rows. Excluded from app eslint/tsc
    (Deno runtime).
  - ⏳ **Director:** deploy the function (`supabase functions deploy delete-account`). Until then,
    `functions.invoke` errors and the confirm screen shows the retryable "not deleted" message — by
    design. Executing a real deletion + on-device verify is a Director/device step.
  - ✅ **Deploy approved (Director, 2026-10-31) and wired.**
    - `deploy-functions.yml` now deploys `delete-account` with JWT verification ON. The gateway
      rejects calls without a session, and the function deletes only the user its token names.
    - The function was brought up to date before switching it on:
      - it resolves the service key the same way as `send-notifications` (legacy variable or
        the new `SUPABASE_SECRET_KEYS`);
      - it verifies the caller with `admin.auth.getUser(token)` instead of needing a second
        (anon) key.
    - Every table referencing `auth.users` cascades: no `references auth.users` without
      `on delete cascade` in any migration. So deletion erases collection, profile, push
      devices, notification log, purchase records and the household link.
  - ✅ **Smoke test after every deploy** (`deploy-functions.yml`, job "Account deletion works"):
    - signs in a throwaway anonymous account with the public key;
    - checks the function refuses a call without a session (401);
    - deletes the account (`{ok: true}`);
    - checks the deleted account's session is rejected.
    - The sandbox cannot reach Supabase, so the live proof runs in CI.
  - ✅ **Deployed + verified live (2026-10-31, deploy run 41201818700).** The smoke job:
    - signed in a throwaway anonymous account;
    - got 401 calling the function without a session;
    - deleted the account (`{"ok":true}`);
    - saw the deleted account's session rejected (403).
    - Settings → "Delete account & data" now works on any build, with no app update needed.
- **T-094 · Retention policy & auto-expiry** — *Claude · S · `DONE` (applied + verified live 2026-10-29) · deps: T-091 · [PRIVACY §2](PRIVACY-COMPLIANCE.md)*
  - ✅ `lib/retention.ts` (3 tests): `DEFAULT_RETENTION` windows (runtime location 30d < inactive
    anonymous 90d < analytics 365d) + `isExpired`/`expiryMs`. Remaining: the pg_cron job that
    applies expiry (deletes stale rows / anonymous users).
  - ✅ **The job** (migration `20261029000004_retention.sql`): `public.apply_retention()`, run daily
    at 03:41 UTC by pg_cron. SECURITY DEFINER; users cannot execute it. It deletes:
    - `notification_log` rows older than **30 days** (new window, `notificationLogDays`). The
      sender's caps read 48 h.
    - **anonymous** accounts with no activity for **90 days**, with everything that cascades from
      `auth.users`. All 14 FKs onto it cascade or set null, checked live. Email-linked accounts
      are never expired.
  - ⚠️ **Activity is the latest of every signal**: sign-in, user update, session refresh,
    refresh-token rotation, collection write, push-device re-registration. `last_sign_in_at` alone
    does not move on a token refresh, so a user who opens the app daily would have been deleted.
    When in doubt, the job keeps the account.
  - Not handled here, by design: runtime location is never stored server-side (T-091), and
    analytics retention is the PostHog project setting (Director, with T-035).
  - Tests:
    - `pipeline/tests/test_retention_job.py` pins the SQL windows to `lib/retention.ts`, which
      the privacy policy quotes.
    - `pipeline/db/verify.py` gained 10 rolled-back live checks, with throwaway accounts: an idle
      anonymous account is deleted; one with a session refreshed today, one with a collection
      write today, and an idle email-linked one are kept; a 40-day-old log row is deleted and
      yesterday's kept.
  - The privacy policy draft now says "deleted automatically", not "eligible for deletion". It
    lists notification history, and says runtime location is not stored server-side (legal
    review is still T-095).
  - ❓ **Director, worth a look:** the app is seasonal. Someone who stops opening it from November
    to March (more than 90 days) comes back to an empty collection. The window is one constant
    plus its SQL twin; 400 days would cover a full season cycle.
  - ✅ **Applied + verified live (2026-10-29):**
    - db-migrate run 40837678318 applied it; `cron.job` lists `apply-retention 41 3 * * *`.
    - The verify run 40837721891 passed all 22 checks, rolled back.
    - Dry run of the activity rule before the first night: of the 3 anonymous accounts, the 2 July
      test accounts (`e249bbd6`, `5e6763d4`, idle since 5 and 7 July) expire on the first run. The
      Director's phone account (`0e08dc15`, active 28 Oct) is kept.
  - ✅ **Customers are never expired (2026-10-29, with T-217).** Since purchases became
    server-side entitlements, an anonymous account can hold one. Deleting it after 90 idle days
    would have dropped a paid unlock, and for a Family owner every member's unlock too. Migration
    `20261029000007` adds the condition "no active entitlement" to the job, and a new live check
    covers "anonymous, idle for 200 days but owns a purchase: kept".

## F10.4 — Legal Artifacts
- **T-095 · Privacy policy + in-app consent copy** — *Claude + Director · M · `IN-PROGRESS` (published 2026-11-01 at nytta-ai.se/nearby/privacy/; 🆕 passages still go to the reviewer; in-app link T-228) · deps: T-009, T-088 · [PRIVACY](PRIVACY-COMPLIANCE.md)*
  - ✅ Draft policy `docs/legal/PRIVACY-POLICY.md` written from PRIVACY-COMPLIANCE.md: what's
    collected + legal basis, no-ads/no-sale, location derive-once-and-discard, sub-processors
    (Supabase/PostHog/RevenueCat/Google Play), retention windows, GDPR rights (in-app export +
    delete), IMY complaint route, 13+ age-gate. Honest and minimization-first.
  - ⚠️ **Director:** fill the `[bracketed]` controller identity + contact email, get legal review
    (T-009), and **publish at a stable URL** — that URL is the required Google Play privacy-policy
    link. In-app "Privacy policy" link (Settings) wires up once the URL exists.
  - ✅ **Updated for the features built since review (2026-10-30)**, every new passage marked 🆕
    so the reviewer sees only what changed:
    - purchases: what the entitlements table holds, refunds, restore;
    - Family: invite code, members as "joined on <date>", minors joining;
    - catch spots: one fix compared on the device; neither the position nor the spot is sent,
      and a catch records only species and time;
    - travel notice: on the device only;
    - community totals: counts only;
    - processors: OpenFreeMap tiles (IP + viewed area, no account id) and FCM;
    - retention: accounts holding a purchase are not expired; purchase and Family records end
      with the account; deleting the account does not refund.
    - Each claim was checked against the code, which found one gap: the data export leaves out
      purchases and Family membership. That is now **T-219**.
  - ⚠️ **Director:** send the 🆕 passages to the legal reviewer. Then fill the brackets and
    publish (unchanged).
  - ✅ **Published (2026-11-01).** Controller filled in: Tudor Grigoriu, enskild firma trading as
    Nytta AI, Förmaksvägen 13, Växjö; contact info@nytta-ai.se. The personnummer (an EF's org.nr)
    is deliberately left off a public page, and a test guards it. Hosted on the Director's
    existing site instead of a new repo: https://nytta-ai.se/nearby/privacy/ and
    https://nytta-ai.se/nearby/delete-account/ (the deletion page Play requires, en + sv, from
    `docs/legal/DELETE-ACCOUNT.md`). `pipeline/legal_site.py` builds both from docs/legal with a
    small Markdown subset (no new dependency), dropping the draft note and 🆕 review markers;
    `pipeline/tests/test_legal_site.py` covers it. The deletion page says analytics events are
    kept (random id, ~365 days), because account deletion does not reach PostHog.
  - Remaining: the 🆕 passages go back to the legal reviewer (republish on change); the in-app
    link (T-228).
- **T-096 · Processor DPAs + EU residency verified** — *Director · M · `DONE` (Director 2026-10-31) · deps: T-009 · [PRIVACY §2](PRIVACY-COMPLIANCE.md)*
  - Signed DPAs and verified EU residency/SCCs for Supabase, RevenueCat, PostHog.
  - ✅ **Done (Director, 2026-10-31):** DPAs signed and EU residency / SCCs verified for Supabase,
    RevenueCat and PostHog. Supabase runs in eu-central-1 (Frankfurt), and PostHog uses EU Cloud
    (`eu.i.posthog.com`, see `.env.example`). OpenFreeMap tile requests carry only the area being
    viewed, never a user identifier.

---
---

# E11 — Launch, Analytics & Ops
**Phase:** P2 · **Goal:** ship the single-region public app and be able to see what it's doing.

## F11.0 — Google Play Internal Testing (first testable build)
The fastest path to real testers holding the app: Google Play **Internal testing** (≤100 testers,
opt-in link) — it skips the "closed testing, 12+ testers, 14 days" rule that gates production for
personal accounts. Ships the current prototype loop; IAP/data-layer/map are deferred.

- **T-140 · Android build config for the first Play build** — *Claude · S · `DONE` (config committed; EAS env + build run are Director) · deps: T-014 · [TSD §1](TSD.md)*
  - ✅ `app.json`: added the required **`android.package`** (`com.nearlife.nearby`) + matching iOS
    `bundleIdentifier`; added **`expo-notifications`** and **`expo-location`** config plugins (the
    latter with an honest, PRIVACY §1-aligned when-in-use permission string).
  - ✅ `.env.example`: documents the four `EXPO_PUBLIC_*` build vars (Supabase URL + publishable
    key, PostHog key + host) and how to provision them as EAS environment variables per profile.
  - ⚠️ **Package id is permanent once uploaded to Play** — Director confirms/changes
    `com.nearlife.nearby` before the first upload. Creating the EAS env vars and running
    `eas build -p android --profile production` (needs `eas login`) remain Director steps.
  - ✅ (2026-10-31) `app.json` slug `nearby` → **`nearlife`**: the EAS project behind
    `extra.eas.projectId` was created with slug `nearlife`, and EAS refuses every command
    (`env:create`, `build`) on a mismatch. The slug is Expo's internal id only; the store name
    (Nearby), scheme (`nearby`) and package (`com.nearlife.nearby`) are unchanged. Pinned by
    `__tests__/appConfig.test.js`. EAS also needs Node ≥ 20.19.4 locally (LAUNCH-CHECKLIST Step 3).
- **T-141 · On-device smoke test of the prototype loop** — *Claude + Director · M · `TODO` · deps: T-140 · [GDD §9](GDD.md)*
  - Run the app on a real device (Expo Go / dev build) and walk onboarding → This Week (incl. the
    live-events strip) → species card → catch minigame (all five categories) → Helped pledge →
    Settings (consent, export, language). Fix layout/runtime issues so testers get a working app.
    Confirm Supabase anonymous auth + collection persistence work on-device (closes the T-027
    device-run gap). This pays down the "not visually verified" debt across the screens.
  - Also at the largest system font size and with TalkBack on (T-329 · review I-25): every screen
    still fits, and every control is read out by name.
  - Minigames (T-366 · review I-06): the ring, fish, band and insect move smoothly on a low-end
    Android phone, the drawn fish/insect match what is scored, and a catch and a miss each vibrate.
  - Field notes (T-348): "Take photo" and "Choose photo" each add a photo to a note, it shows under
    the note after a restart, and deleting the account removes it.
  - Share (T-368): "Share as image" sends a picture that carries the photo credit.
- **T-162 · Align SDK-57 dependencies + add expo-dev-client (dev-build enablement)** — *Claude · S · `DONE` · deps: T-140 · [TSD §1](TSD.md)*
  - ✅ Expo Go can't run this SDK-57 app, so device testing needs an EAS **dev build** — which needs
    `expo-dev-client`. Installing it required aligning the SDK-57 patch set: `expo` ~57.0.2 → ~57.0.10,
    `react-native` 0.86.0 → 0.86.2, and the `expo-*` packages, resolved with a clean install (a stale
    tree produced a phantom `@react-native/jest-preset` peer conflict).
  - ✅ All verify (1129 tests / lint / typecheck) runs on the aligned set; `package-lock.json`
    normalized so CI `npm ci` stays consistent. **Director:** `eas build --profile development` +
    install the APK, then `npx expo start --dev-client` (the on-device run is T-141).

## F11.1 — Store Submission
- **T-097 · Store listings + assets** — *Claude + Director · M · `IN-PROGRESS` (copy sv+en, icon and feature graphics done; screenshots, privacy URL + Play entry pending) · deps: T-084 · [review]*
  - ✅ `docs/launch/PLAY-STORE-LISTING.md`: short + full description (honesty-safe copy), category,
    **Data safety** answers, **content-rating** (IARC) answers, **target audience 13+**, **Ads: No**,
    and **App access = no login required**. All reflect the first internal-testing build (no IAP yet).
  - ⚠️ **Director:** trademark-check the name "Nearby" (generic — may collide); supply the
    **feature graphic (1024×500)** + screenshots (need a running build, T-141); enter the listing +
    App-content answers in Play Console. Revisit Data safety/Ads if IAP or a social layer is added.
  - ✅ **Updated for the v1 app (2026-10-31).**
    - [LAUNCH-CHECKLIST.md](launch/LAUNCH-CHECKLIST.md) is the Director's ordered path, 12 steps
      from Play Console to production, saying where to click and what to enter. It links the
      payment, Sentry and listing details.
    - Listing copy: in-app purchases (3 free catches/season, Full Game, Family, county packs),
      catch spots, 8,000+ species; fungi removed, since the catalogue has none.
    - Data safety: purchase history, crash logs and diagnostics (consent) added. Approximate
      location is the home county only. Precise location is declared not collected: it never
      leaves the phone.
    - Found: Play requires a public **delete-account URL**. It is now Step 10, published
      alongside the privacy policy, and the personal-account 12-tester/14-day closed test is
      written down.
  - Remaining: name check, graphics and screenshots, the hosted pages (Step 10), then entering it
    all in Play Console (Director).
  - ✅ **Brand mark + store graphics (2026-10-31).** The app still shipped Expo's template icon (a
    blue "A"). New mark (Director's pick, 2026-11-01, replacing a first leaf-in-pin version): a
    children's-book blue tit (blåmes) on a branch inside a cream map pin on the app's greens, ink
    outlines with watercolour-style paint; the themed icon is a simple bird silhouette. Drawn as SVG in
    `scripts/store-assets/` and rendered with the bundled Playwright, so every size comes from one
    source: `assets/icon.png`, the adaptive foreground/background, the themed (monochrome) icon,
    splash, favicon, the 512² Play icon and 1024×500 feature graphics in sv and en
    (`docs/launch/store-assets/`). Adaptive fallback colour → `#1c3a28`. `__tests__/storeAssets.test.js`
    pins the Play sizes and fails if the template icon comes back.
  - ✅ Listing: Swedish default + English, name `Nearby: Naturalmanacka` / `Nearby: Nature Almanac`
    (a suffix against the "Nearby" name collision), short and full descriptions with paste-ready
    files, App access answered **restricted** (paid products + Family code; reviewers can't buy).
  - Screenshots done (T-226). Remaining: the privacy-policy URL (Step 10), a reviewer access code before review, Play entry.
- **T-098 · App Store + Play submission & review** — *Director · L · deps: T-095, T-096, T-097, all P2 build epics · [PRIVACY §3](PRIVACY-COMPLIANCE.md)*
  - Builds submitted; review passed; app live in target market.

## F11.2 — Observability
- **T-099 · Production analytics dashboards** — *Claude · S · `IN-PROGRESS` (defined + drift-tested; creating it in PostHog pending) · deps: T-035 · [TSD §8](TSD.md)*
  - Retention, conversion (taste funnel), notification open rate dashboards live.
  - ✅ **Defined (2026-10-30):** [docs/launch/DASHBOARDS.md](launch/DASHBOARDS.md) §2, one
    "Nearby: production" dashboard:
    - **Retention:** weekly retention and active people.
    - **Sales:** the catch-limit funnel, the same steps as `salesFunnel()` and limited to
      Full Game and Family. Plus purchases by product, where the store is opened, and purchases
      that don't finish. Revenue itself comes from RevenueCat and Play, because the app never
      sends prices.
    - **Notifications and pull:** opens (rate against `notification_log`), how people find
      species, organic pull, and demand for identification (T-222's evidence).
    - Guarded by the same drift test (`__tests__/dashboardsDoc.test.js`).
  - **To close:** create it in PostHog, the same way as T-037.
- **T-100 · Error & pipeline monitoring** — *Claude · S · `IN-PROGRESS` (all built; Sentry project + EU DSN created 2026-11-06; EAS variable, DPA and the next build pending, Director) · deps: T-045, T-064*
  - Crash/error reporting on the app; alerting if the data pipeline or notification cron fails.
  - ✅ **Pipeline and cron alerting built (2026-10-30)**: `pipeline/db/health.py` plus
    `.github/workflows/health.yml`, running daily at 05:37 UTC. A red run is the alert, through
    GitHub's failed-workflow email to the owner: no new service, no cost.
    - **Crons:** each must be scheduled, have a successful last run, and have succeeded
      recently. send-notifications within 3 h; apply-retention within 26 h, because a stalled
      retention job means data outliving the stated window.
    - **The notification Edge Function's answers to pg_net** (any timeout or ≥ 400 in the
      ~6 h pg_net keeps). The cron reports "succeeded" as soon as the call is queued, so this
      is the only place a failing function shows.
    - **Every Swedish county with presence also has visible catch spots.**
    - The yearly pipelines (data, catch spots, photos) are workflows, and GitHub already
      emails when they fail.
    - 8 tests.
  - Remaining: **crash and error reporting in the app.** The usual tool, Sentry, has a free
    tier but means a new dependency, a Director-owned account and a privacy-policy processor
    entry. Director decision before building.
  - ✅ **App crash reporting built (Director chose Sentry, consent-only, 2026-10-31).**
    - `lib/crashReporting.ts` starts Sentry only when all three hold: the build has
      `EXPO_PUBLIC_SENTRY_DSN`, it carries the native module (loaded lazily, like RevenueCat),
      and the user granted analytics consent. It closes again on withdrawal.
    - **No identity:** `sendDefaultPii: false`, no screenshots or view hierarchy, `user`
      stripped from every event, and fetch/xhr/console breadcrumbs dropped (their URLs and logs
      can carry account ids). 5 tests.
    - **Dependency:** `@sentry/react-native@8.31.0`, recorded reason: decision above, released
      2026-10-15. An `overrides` pin (`expo-router: 57.0.11`) settles Sentry's *optional*
      expo-router peer against Expo 57. expo-router itself is not installed, and `npm ci` stays
      standard.
    - Privacy policy: Sentry is added as a 🆕 processor (consent-only, no identity, 30 days).
    - **Director:** create the Sentry project in the EU region and give me the DSN (public), add
      it to EAS, and accept the DPA. Steps: [docs/launch/SENTRY-SETUP.md](launch/SENTRY-SETUP.md).
      The next build then reports.
    - ✅ **2026-11-06:** project `nearby` in org `tudor-grigoriu`, DSN on `ingest.de.sentry.io`
      (EU, as the privacy policy says). The DSN lives in EAS and `.env.local`, not in the repo.
      Remaining: `eas env:create EXPO_PUBLIC_SENTRY_DSN`, accept the DPA, and the next build.

## F11.3 — Attribution
- **T-101 · Attribution surfaces** — *Claude · XS · `DONE` (copy live; DOIs when the pipeline lands) · deps: T-045, T-046 · [DATA-SOURCING](DATA-SOURCING-LICENSING.md), [USER-FLOWS §9](USER-FLOWS.md)*
  - ✅ The Settings screen's "Data & attribution" section shows GBIF ("GBIF.org and its
    contributing datasets") and "© OpenStreetMap contributors" (i18n `attribution.*`). Per-dataset
    DOIs get appended once the GBIF pipeline captures them (T-045).

---
---

# E12 — Post-Validation Expansion (v2)
**Phase:** P3 · **Goal:** the deferred SKUs and social layer, built only once single-player
conversion is proven. Cut from v1 deliberately ([ECONOMY](ECONOMY.md), [GDD §8](GDD.md)).

## F12.1 — Family SKU & Households
> **Moved into v1 (Director, 2026-10-29)**, scoped to the **shared unlock**. Family is $9.99 / 99
> SEK for up to 5 people, each with their own collection. The shared almanac stays v2 (T-104).
> See ECONOMY.md.

- **T-102 · Households (shared unlock)** — *Claude · M · `DONE` (applied + verified live 2026-10-29) · deps: T-217 · [ECONOMY](ECONOMY.md), [TSD §3](TSD.md)*
  - `households` (owner, invite code) and `household_members` (≤ 5 including the owner). The owner
    is whoever holds the Family entitlement. A member's Full Game is derived on the server from
    membership, so it can never be granted client-side (same rule as T-200).
  - Join by code, leave, and owner removes a member. When the Family purchase ends (refund), every
    member loses the derived entitlement.
  - Live checks in `verify.py`: the 6th join is refused; a stranger cannot read a household; a
    member cannot grant themselves anything.
  - ✅ **Built (2026-10-29):** migration `20261029000008_households.sql`.
    - Tables: `households` (owner, unique invite code) and `household_members` (one household per
      person). Users have no grants and no policies on either; every read and write goes through
      SECURITY DEFINER functions.
    - Functions:
      - `create_household()`: Family required; idempotent.
      - `join_household(code)`: locks the household row for the last seat. Refuses when the 5
        people (owner included) are taken, when the code is wrong, or when the owner's Family is
        no longer active.
      - `leave_household()` and `remove_household_member(id)`, the latter owner only.
      - `my_household()`: a member sees the size, never the code; the owner sees the code and the
        members' opaque ids.
    - Invite codes are 8 characters from a 32-symbol alphabet without look-alikes (~10¹²). They
      are drawn from `gen_random_uuid()` bytes, i.e. the server's cryptographic RNG.
    - **A member's Full Game is derived, not granted.** `refresh_full_game` adds "member of a
      household whose owner holds Family", and `set_entitlement` refreshes every member when the
      owner's Family changes. A delete trigger on members refreshes whoever leaves, is removed,
      or loses the household because its owner deleted their account.
    - 15 rolled-back live checks in `verify.py`, plus 4 static guards in
      `test_households_sql.py`.
  - ✅ **Applied + verified live:** db-migrate applied `20261029000008`, plus `…07`, the T-094
    customer guard. The verify run 40877218364 passed all 50 checks, rolled back. That includes:
    a 6th person is refused; a refund removes every member's Full Game; nobody can join a
    household whose Family was refunded; members cannot read the tables.
- **T-103 · Family SKU + invite flow** — *Claude + Director · M · `IN-PROGRESS` (invite flow done; buying Family waits on the Store, T-085) · deps: T-102, T-083 · [ECONOMY](ECONOMY.md)*
  - The `family` product (Director creates it in Play Console at 99 SEK) is the RevenueCat
    entitlement that makes its buyer a household owner. A screen shows the invite code (share
    sheet) and the member list, and offers join-with-code to non-buyers.
  - Minors: joining adds no personal data (anonymous accounts linked by a code), and the age
    gate rules still apply per member. Confirm with legal review (T-009).
  - ✅ **Invite flow (2026-10-29):**
    - `lib/family.ts` calls the T-102 functions: `parseHousehold`, `normalizeInviteCode` (accepts
      spaces, dashes and lower case, and refuses impossible codes before asking the server), and
      `familyErrorKey`, which maps each refusal to its own message.
    - `FAMILY_MAX_PEOPLE` is pinned to the SQL cap.
    - `components/FamilyScreen.tsx`, reached from Settings → Family:
      - in no family: join with a code (a Family buyer can also start one);
      - owner: the code grouped as "ABCD 2345", a Share button, seats taken, and Remove;
      - member: status and Leave;
      - a refunded family is explained plainly.
    - After any change the app re-reads entitlements, so the Full Game appears or disappears at
      once. The screen never sells.
    - en + sv. 18 tests. The honest-copy test caught "right now" in a draft error message, now
      reworded.
  - Remaining: the Family product card in the Store (T-085), which needs T-004 + the SDK.
- **T-104 · Family shared almanac** — *Claude · L · v2 · deps: T-102 · [USER-FLOWS §7 (v1 note)](USER-FLOWS.md)*
  - Household view, member activity feed, family impact counter, personal/family toggle on Home.
    Deferred: v1 Family is the shared unlock only.
- **T-223 · "Identify with iNaturalist" button (v1 stopgap for T-222)** — *Claude · XS · `DONE` (Director 2026-10-30) · deps: — · [USER-FLOWS](USER-FLOWS.md)*
  - Director decision: until on-phone identification ships (T-222, v2), v1 hands identification
    to iNaturalist.
  - ✅ **Built:**
    - The This Week screen's link row gains "📷 Identify with iNaturalist" next to Counties.
    - It opens the Play Store listing of **Seek by iNaturalist**
      (`org.inaturalist.seek`): free, no account, works offline, made for families. Chosen over
      the main iNaturalist app, which asks people to sign up and post observations. The listing
      shows "Open" when Seek is installed.
    - Android can't launch an app by package through a link, and checking for it would need a
      package-visibility permission. If there is no Play Store app, the web listing opens
      instead; it never throws.
    - We send iNaturalist nothing.
    - Analytics `identify_opened` (with consent) measures demand: the evidence for building
      T-222.
    - en + sv copy. 6 tests.
- **T-222 · Photo identification, on the phone** — *Claude + Director · XL · `DEFERRED` (v2, Director 2026-10-30) · deps: T-202, T-221 · [PRIVACY](PRIVACY-COMPLIANCE.md), [GDD §4](GDD.md)*
  - Director request: identify a photographed organism (insects, mammals, birds, flowers,
    trees, mushrooms) for free.
  - **Approach chosen: BioCLIP running on the phone, limited to our catalogue.**
    - The rejected alternatives all cost money or need a partnership: the iNaturalist / Seek
      vision API (partners only), Pl@ntNet (plants only; commercial use believed paid), and
      Google Lens or general AI vision APIs (paid per photo).
    - BioCLIP is an open model trained across the tree of life. Its weights are reported
      MIT-licensed; **confirm before building.**
    - It scores the photo only against our ~6,824 species names. That is more accurate than
      ranking every species in the world, and it shows "best guesses", never one confident
      answer.
    - No server and no per-photo cost (invariant #7). The photo never leaves the phone
      (PRIVACY §1).
  - **Mushroom safety rule (invariant #5), non-negotiable:**
    - Every fungus result says "never eat anything based on this app".
    - Edibility is never shown or implied.
    - Tests enforce both.
  - Costs to plan for:
    - The model adds ~100–200 MB (quantised), so download it on first use rather than in the
      install.
    - A native ML runtime (ONNX Runtime or TFLite) means a new EAS build.
    - Accuracy is weaker for small insects.
  - Possible game tie-in: a confident identification of a species active in the region can
    count as the "Spotted" confirmation.
  - Checks before starting: whether fungi are in the catalogue at all (T-221 shows what the
    679 uncategorised species are), the licence of the model and its training data, and
    on-device speed on a mid-range Android phone.

## F12.2 — Regions & World Pass
> **Moved into v1 (Director, 2026-10-29).** v1 is Sweden only, so a "region" is one of the 20
> counties that are not your home county, and the "World Pass" covers all of Sweden. **Prices
> (Director, 2026-10-30): 29 SEK per county, 99 SEK for all of Sweden.**

- **T-105 · Region pack + All-Sweden pass products** — *Claude + Director · M · `IN-PROGRESS` (built; sandbox purchase pending the Play setup, T-004) · deps: T-217, T-083 · [ECONOMY](ECONOMY.md)*
  - Products (Director creates them in Play Console): one pack per county, or a single
    "pick a county" pack, plus the all-counties pass. Owned regions are recorded server-side by
    the T-217 webhook, never client-side.
  - Region switcher: home county plus owned counties. A locked county shows its This Week list
    as a preview (names + photos), with catching and the full Almanac locked. The mission
    content stays free everywhere (invariant #2).
  - ✅ **Products recognised by id (2026-10-30).** `region_swe_<n>` (21 products, 29 SEK) and
    `all_regions` (99 SEK) grant `region_SWE_<n>_1` / `all_regions` from the webhook's
    `product_id`. The Director therefore creates the products but **no** RevenueCat entitlements
    for them, 22 fewer by hand. A grant named both ways is applied once. The guide lists every
    product id with its county (PAYMENTS-SETUP.md, Part E). 7 more planner tests.
  - ✅ **Counties screen + county switching (2026-10-30):**
    - `lib/regionAccess.ts` (5 tests): `regionAccess` gives home / owned (pack or all-Sweden pass)
      / locked; `canCollectIn`; `countyList` lists home first, then alphabetical in the reader's
      language (Swedish puts Ö last).
    - `components/CountiesScreen.tsx` (5 tests): all 21 counties with the store's pack prices, the
      All of Sweden card, and Open / Your home county tags. Any county can be opened to look
      around. Buying uses the product id `region_swe_<n>`, and with the pass nothing is for sale.
    - App: This Week and the Almanac follow the **county being viewed**; notifications always
      follow the home county. In a locked county:
      - tapping a species opens its card **without spotting** it;
      - the card's catch button explains how to open the county and leads to Counties;
      - help/protect stays free (invariant #2);
      - a banner says which county you are looking at and offers "Back to <home>".
    - Entry points: a 🗺 Counties link under the This Week title, and Settings → Counties.
    - The purchase gateway now takes any product id (+1 test).
    - Not covered by an App-level test: the switching wiring itself. The rules it calls are
      unit-tested.
  - ✅ **Packs vs Full Game made explicit (2026-10-30):** the Counties screen now says that a
    county opens *where* you catch, not *how many* (`counties.catchesNote`, en + sv). It is
    hidden for Full Game owners. Rationale in [ECONOMY](ECONOMY.md). 1 test.
- **T-218 · Travel: notice when the phone is in another county** — *Claude · S · `DONE` · deps: T-105, T-090 · [ECONOMY](ECONOMY.md)*
  - While the app is open, a coarse position check (county only, discarded at once, same
    resolver as onboarding, T-090) notices that you are outside your home county. It offers that
    county's preview and its pack, once per county per visit. It never nags, and it never fires on
    a delight moment (invariant #4).
  - The hometown stays locked (ECONOMY.md); this only opens another county alongside it.
  - ✅ **Built (2026-10-30):**
    - `lib/travel.ts` (7 tests): `travelOffer` returns the county the phone is in, never home,
      never the county already on screen, and the same county at most once per **14 days**.
    - `lib/travelStore.ts` keeps "county X offered at time T" on the device only. It never holds
      a position (tested) and is cleared with the account.
    - `components/useTravelOffer.ts` (5 tests) takes **one** coarse fix (`getLocationFixOnce`)
      on launch and when the app returns to the foreground, at most every 30 minutes. It resolves
      the fix with the onboarding county resolver and drops it. It runs only with location
      consent and never asks for a fix otherwise (tested). No background location.
    - On This Week, a quiet banner reads "You're in Skåne. See what's active in this county this
      season?" with **Look around** / **Not now**. Never a modal, never on a delight moment, and
      it sells nothing: a pack is one more tap away, on Counties. en + sv.
    - Privacy: this fits the policy's "approximate location while using the app". Here it is
      coarser than a grid cell, a county, and it never leaves the device.
- **T-219 · Data export includes purchases and Family membership** — *Claude · S · `DONE` (applied + verified live 2026-10-30) · deps: T-092, T-217, T-102 · [PRIVACY §2](PRIVACY-COMPLIANCE.md)*
  - Found by T-095: "Export my data" holds the profile, consent and collection, but not the
    purchase records (`entitlements`) or the household link (role, joined date), which the
    server now keeps per account. Under GDPR access/portability the export must show them.
  - Acceptance: the export bundle lists each entitlement (id, product, active, changed at) and
    the household (role, joined/created at, member count; never other members' ids). Tests cover
    an account with none, with purchases, as owner and as member.
  - ✅ **Built (2026-10-30):** export format `nearby.export.v2` (lib/dataExport.ts).
    - `purchases`: every `entitlements` row (refunded ones too), read under RLS by
      `SupabaseExportSource`.
    - `household`: role, since, people, active, code (owner only), and members' join dates.
      Member account ids are left out: they identify other people's accounts.
    - `unavailable` names a section the server couldn't be asked for (offline), so an empty
      list is never mistaken for "we hold nothing".
    - A member had no way to read their own join date (no table access, T-102), so migration
      `20261030000003` adds `since` to `my_household()`. Owner: household created. Member:
      joined. Grants unchanged.
    - Covered by 8 tests, 1 static SQL guard and 1 live verify check.
  - ✅ **Applied + verified live (2026-10-30):** db-migrate run 41109167369 applied
    `20261030000003`. Verify run 41109358934 passed, including the new check "a member sees
    since when they joined".
- **T-220 · iNaturalist as a second photo source** — *Claude · M · `DONE` (first run 2026-10-30: 637 photos, coverage 80%) · deps: T-202 · [DATA-SOURCING §5](DATA-SOURCING-LICENSING.md)*
  - Director request (2026-10-30). 2,027 of 6,824 species (30%) had no commercial-safe
    Wikipedia photo. By group: insects 61% covered, plants 84%, birds 92%, mammals 98%, fish
    99%.
  - ✅ **Built:**
    - `pipeline/media/inaturalist.py`: taxa search with an exact species match (or a synonym
      via `matched_term`); the default photo if its licence is safe, else the first safe
      taxon photo; iNaturalist's 500 px rendition.
    - `media/licenses.inat_license` is an allow-list of `cc0` / `cc-by` / `cc-by-sa`; every NC
      and ND code, and "all rights reserved", is dropped.
    - The photo job runs it after the Wikipedia pass, for misses only, most-observed first,
      in the same time budget.
    - Migration `20261030000004` adds `species_media.sources_tried`, so each miss gets one
      iNaturalist look and is not re-queried weekly. A later source never replaces a photo
      already chosen (`url is null` guard).
    - The app credits "via iNaturalist" or "via Wikimedia Commons" from the source page's host
      (`photoSourceName`), and never names a platform it can't recognise.
    - 12 tests (9 Python, 3 TS).
  - Storage: at most ~2,000 × ~60 KB ≈ 120 MB more, so ≤ ~450 MB of the 1 GB free tier
    (invariant #7).
  - ✅ **Applied + first run done (2026-10-30, run 41111237736, green, 1 h 27 min).**
    - iNaturalist was asked about 2,027 species without a photo: **637 photos found** and
      1,381 without a commercial-safe one. 9 hit connection resets and stay pending, so the
      weekly run retries them.
    - Catalogue coverage is now **5,435 of 6,825 species (80%, up from 70%)**. By group:
      insects 74% · arachnids 65% · plants 87% · birds 92% · mammals 98% · molluscs 98% ·
      fish, amphibians and reptiles 100%.
    - Storage: 5,435 objects, **391 MB of the 1 GB free tier** (invariant #7).
- **T-221 · 679 species have no category** — *Claude · S · `DONE` (2026-10-30) · deps: T-177*
  - Found with T-220 (2026-10-30): `species.category` is null for 679 catalogue species. They
    get only a generic glyph, the cautious habitat default (T-047) and no category in the
    almanac filters.
  - Acceptance: find why the taxon-group mapping leaves them out (likely groups outside
    bird / mammal / fish / insect / plant: spiders, molluscs, fungi, lichens, reptiles,
    amphibians), map each to a category the app has or add one, reload, and leave none null.
  - ✅ **Done (2026-10-30). The real problem was the display, not the data.**
    - The null-category species are, across the whole database: 844 arachnids, 400 molluscs,
      17 amphibians and 15 reptiles; 679 of them are in the catalogue. **No fungi:** the
      catalogue has none, which matters for T-222's mushroom plans.
    - `category` is null on purpose (T-042/T-207): it is the catch minigame, and these groups
      borrow one. But the app also showed and filed species by it, so a snail was a 🌼 under
      Plants, a spider a 🦋 under Insects, and a frog a 🦔 under Mammals.
    - Fix: `lib/species/group.ts` adds `SpeciesGroup`, the minigame categories plus amphibian,
      reptile, arachnid and mollusc, set from `taxon_group`. Glyphs, almanac chips, completion
      badges and This Week use `groupOf`; the minigame is unchanged.
    - New glyphs 🐸 🦎 🕷️ 🐌, with en + sv labels. Chip order: vertebrates, invertebrates, then
      plants and fungi.
    - The acceptance's "leave none null" was dropped on purpose. Filling `category` would also
      change which minigame these species play, and nothing needs that.
    - 5 tests.
- **T-106 · New-region onboarding pipeline (repeatable)** — *Claude + Director · L · deps: T-042, T-052 · [ECONOMY](ECONOMY.md)*
  - Repeatable process to open a region: run GBIF/OSM pipeline + light content pass (safe-default
    advice + follow-law) + Director editorial review. Modeled as growth spend.
- **T-107 · Waitlist for unopened home regions** — *Claude · S · `DONE` (graceful path; the waitlist itself is T-214) · deps: T-090 · [review]*
  - Signup from an unopened region → graceful "not in your area yet — join the waitlist" path
    instead of a dead app.
  - ✅ `deriveHometown` now says *why* there is no hometown: `no-fix` (GPS off, timeout) or
    `outside-sweden`. Outside Sweden gets its own onboarding screen — "Not in your area yet / Nearby
    covers Sweden for now…" → **Explore the preview** — instead of a silent preview whose banner
    told them to "allow location" (which they had). The banner now reads true in every case:
    "Preview — showing a sample region until Nearby knows your home county." en + sv; the honesty
    catalog test covers the new strings.
  - The **waitlist** half is deliberately not built: what to collect (an email? only a country
    count?) is a product + privacy decision — logged as T-214.
- **T-214 · What does the out-of-area waitlist collect?** — *Director · S · `DONE` (decided: collect nothing in v1) · deps: T-107*
  - Options: (a) nothing — the T-107 screen is enough until v2; (b) an anonymous count of
    out-of-area installs (no PII; would need a coarse country, i.e. a reverse lookup the app avoids
    today); (c) an opt-in email for "tell me when Nearby reaches Norway" — PII, needs a consent line
    and deletion path. Claude builds whichever is chosen.
  - ✅ **Decided (Director, 2026-10-31): (a) nothing for v1.** The T-107 "not in your area yet"
    screen stays as it is. It collects no data, so it adds nothing to the privacy policy.
    - Revisit when planning the v2 Nordic launch. The opt-in email waitlist (c) was the
      recommended alternative.

## F12.3 — Social
- **T-108 · Local social layer** — *Claude · L · deps: T-081 · [GDD §7](GDD.md)*
  - Neighborhood/town leaderboards, "what your area caught this week," friend comparisons —
    collecting-vs-your-town, which doesn't saturate like solo collecting.

---
---

## Logic-first tasks (built ahead of their integration tasks)
Pure, unit-tested domain logic in `lib/`, extracted so it can be built and verified through the
quality gate **without** the Supabase/EAS accounts (Director-blocked) or a running simulator.
Each feeds a later integration task (UI wiring / Edge Function) that consumes it unchanged.

- **T-110 · Season & active-window helpers** — *Claude · S · `DONE` · deps: T-019 · [GDD §6](GDD.md), [TSD §4](TSD.md)*
  - ✅ `lib/season.ts`: `monthOf`, `seasonOf`, `seasonKeyOf` (winter spans the year boundary),
    `isActiveInMonth`, `activeSpecies`; 7 tests. Feeds T-111, T-112, T-113.
- **T-111 · "Active this week" selection logic** — *Claude · S · `DONE` · deps: T-110 · [USER-FLOWS §3](USER-FLOWS.md), [TSD §4b](TSD.md)*
  - ✅ `lib/thisWeek.ts`: active species ordered new-to-user first, then rarer-before-common,
    stable tie-break; NEW flag per entry; 5 tests. Consumed by T-028/T-078 UI.
- **T-112 · Notification candidate selection & weighting** — *Claude · S · `DONE` · deps: T-110 · [TSD §4](TSD.md)*
  - ✅ `lib/notification.ts`: season-gate → dedupe → `rarity_flavor` weighting → weighted
    sample with an injected RNG; `candidateSpecies`, `weightFor`, `pickWeighted`,
    `selectNotificationSpecies`; 9 tests. Core of T-030 (prototype) and T-062 (production).
- **T-113 · Free-catch season accounting** — *Claude · S · `DONE` · deps: T-110 · [ECONOMY](ECONOMY.md), [TSD §5b](TSD.md)*
  - ✅ `lib/freeCatch.ts`: `canCatch`/`remainingFreeCatches`/`registerCatch` — 3 free catches
    per season, reset on season rollover, unlimited for Full Game, throws past the limit
    (server guard); 6 tests. The logic the Edge Function in T-075 evaluates (never client-trusted).
- **T-114 · Catch-minigame timing/scoring** — *Claude · S · `DONE` · deps: — · [GDD §4](GDD.md)*
  - ✅ `lib/minigame/timing.ts`: `evaluateTiming` grades a tap (perfect/good/miss) against the
    perfect moment with tunable windows, early/late symmetric; 5 tests. Render-free core of the
    bird timing minigame (T-033 prototype, T-069 framework).
- **T-115 · Collection domain model & progress logic** — *Claude · S · `DONE` · deps: — · [TSD §3](TSD.md), [USER-FLOWS §2](USER-FLOWS.md)*
  - ✅ `lib/collection.ts`: `tierStateOf`/`tierStateFor` (● Spotted ◐ Caught ◑ Helped overlay),
    `progressSummary` (3-tier counts), `spottedIds` (dedupe set for notifications); 6 tests.
    Feeds T-056 (store) and T-057/T-058 (almanac UI).

- **T-116 · Collection store seam (interface + in-memory impl)** — *Claude · S · `DONE` · deps: T-115 · [TSD §3](TSD.md), [USER-FLOWS §4–6](USER-FLOWS.md)*
  - ✅ `lib/collectionStore.ts`: async `CollectionStore` interface + `InMemoryCollectionStore`;
    catch/help implicitly spot; spotted time never overwritten; returns copies; 7 tests.
    Lets the prototype (T-027) run before Supabase; the Supabase store (T-056) implements the
    same interface as a drop-in swap.

- **T-128 · Collective-impact aggregation** — *Claude · S · `DONE` · deps: T-115 · [GDD §7](GDD.md), [TSD §3](TSD.md)*
  - ✅ `lib/impact.ts`: `impactSummary` → helped-species / total-pledges / give / protect from
    collection records (works for a user or a community union); 3 tests. Core of the impact
    counters (T-081).

- **T-131 · Notification cadence & quiet-hours logic** — *Claude · S · `DONE` · deps: T-110 · [TSD §4](TSD.md)*
  - ✅ `lib/cadence.ts` (8 tests): `canSendNow` gates a send by quiet hours → daily cap →
    frequency cap (priority order, exact boundaries), and `isQuietHour` handles a window that
    wraps past midnight. Clock/timezone-free (caller passes `nowMs` + local hour); all levers are
    config (`CadenceConfig`, T-065). This is the "may we send now?" half of the engine that the
    scheduled Edge Function evaluates — the prototype cadence (T-032) and production engine (T-063)
    wrap it unchanged, alongside the tested candidate selection (T-112).

- **T-137 · Prime-bonus computation** *(renumbered from T-134 to resolve a merge collision with the pipeline's T-134)* — *Claude · XS · `DONE` · deps: T-110 · [GDD §6](GDD.md)*
  - ✅ `lib/primeBonus.ts` (3 tests): `isPrimeCatch(species, date)` — a catch earns the prime bonus
    only inside the species' active window (reuses `isActiveInMonth`). Wired into the prototype
    catch flow in `App.tsx` (replaced the hardcoded `false`); the production catch resolution
    (T-074) consumes the same helper.

- **T-139 · Badge earn logic** *(renumbered from T-136 to resolve a merge collision with the pipeline's T-136)* — *Claude · S · `DONE` · deps: T-115 · [GDD §8](GDD.md)*
  - ✅ `lib/badges.ts` (4 tests): `earnedBadges(records, species)` → category-completion badges
    (all species in a category spotted), spotted-count milestones (10/25/50), helped-count
    milestones (1/5/10), stable order. Habitat/season badges arrive with the real data layer (E3).
    Core of the badges UI + almanac completion (T-082); labels are i18n at the UI layer.

- **T-138 · Depth-tier climb-by-play logic** *(renumbered from T-135 to resolve a merge collision with the pipeline's T-135)* — *Claude · S · `DONE` · deps: T-115 · [GDD §8](GDD.md), [ECONOMY](ECONOMY.md)*
  - ✅ `lib/depthTier.ts` (7 tests): `unlockedDepth(tier, fullGame)` / `isDepthUnlocked` — Tier 1
    free, then climb by spotting → catching → helping (all three = mastery, level 5); Full Game
    opens all 5 immediately. Tests assert **both** states reach the same depth (progression, not
    paywall). Wired into `SpeciesCard`'s depth row (was a static placeholder). The production task
    **T-060** is this logic + the real Full Game entitlement (T-083, RevenueCat).

- **T-132 · Analytics event catalog + tracker seam** — *Claude · S · `DONE` · deps: — · [TSD §8](TSD.md), [VALIDATION-CRITERIA.md](VALIDATION-CRITERIA.md)*
  - ✅ `lib/analytics.ts` (5 tests): a typed `AnalyticsEventProps` catalog (session start, This
    Week opened, notification delivered/opened, species spotted w/ source, catch attempted/
    succeeded, free-catches exhausted, paywall shown) + a `Tracker` interface with `NoopTracker`
    (safe default) and `InMemoryTracker` (tests/local funnel). `retentionDayIndex` derives the
    D1/D3/D7 buckets the criteria need. Storage-free, no PII (ids/enums only). The PostHog-backed
    tracker (T-035, blocked on the PostHog account) implements `Tracker` as a drop-in.

**Logic-first coverage:** ~22 test suites / ~127 tests green across `lib/`. This is the testable
core the Supabase-backed store, Edge Functions, and RN screens will wrap once accounts land.
Covered: seasons, This Week, almanac grid, notification weighting, notification cadence &
quiet-hours, free-catch, minigame timing, collection model + store, onboarding flow, hometown
resolution, analytics event seam, i18n runtime + locale resolution + coverage matrix, Swedish
content, media schema, collective impact.

- **T-117 · First rendered screen: This Week (prototype shell)** — *Claude · S · `DONE`* (partial toward T-028) *· deps: T-111, T-020 · [USER-FLOWS §3](USER-FLOWS.md)*
  - ✅ `components/ThisWeekScreen.tsx` wired into `App.tsx`: renders the real Kronoberg seed
    data via the tested `thisWeek` logic (empty collection → all NEW), with honest "active this
    season" footnote. Typecheck + lint green.
  - ⚠️ **Not visually verified** — no simulator in this environment. Needs a `npm start` device
    run (Director / next session) to confirm layout and rendering. Collection wiring, tap-to-
    collect, navigation, and states remain for T-025/T-027/T-028.

---
---

# E13 — Internationalization & Localization
**Phase:** P1→P2 · **Goal:** ship alpha in **Swedish + English** and be architected for all **24
EU languages** without a rewrite. Retrofitting i18n later is expensive, so the runtime and the
locale-keyed content model go in now. Full design: [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md).

## F13.1 — i18n runtime & UI strings
- **T-120 · i18n runtime + typed catalog (en, sv)** — *Claude · S · `DONE` · deps: T-010 · [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)*
  - ✅ `lib/i18n/index.ts`: typed `t()`/`createTranslator` with `{name}` interpolation; keys
    derive from the English catalog (missing key → compile error); en → English → key fallback;
    24-locale `Locale` type, `ALPHA_LOCALES`, en + sv catalogs; 7 tests.
- **T-121 · Localize app UI strings** — *Claude · S · `DONE` (This Week; more screens as built) · deps: T-120 · [USER-FLOWS](USER-FLOWS.md)*
  - ✅ `ThisWeekScreen` chrome runs through `createTranslator(locale)` — no hardcoded copy;
    accepts a `locale` prop (device detection in T-123). Species names/content localize in T-122.
    Remaining screens localize as they are built.
- **T-123 · Locale detection & selection** — *Claude · S · `DONE` · deps: T-120 · [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)*
  - ✅ Settings now has a **language override** (English / Svenska, the live locales) that takes
    precedence over device detection — the "user override" the T-120/T-123 runtime anticipated.
    (Persisting the choice across launches lands with profile persistence.)
  - ✅ `lib/i18n/resolveLocale.ts` (pure, 4 tests) maps a BCP-47 tag → supported Locale with
    English fallback; `lib/i18n/deviceLocale.ts` reads `expo-localization`; `App.tsx` uses it.
    User override persists once the Settings screen exists (T-009 flow / USER-FLOWS §9).

## F13.2 — Localized species content
- **T-122 · Locale-aware content architecture + Swedish names** — *Claude · M · `DONE` · deps: T-020, T-120 · [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md), [TSD §3](TSD.md)*
  - ✅ `lib/species/localized.ts`: `commonNameFor`/`contentFor` keyed by locale with English
    fallback; `lib/species/names.sv.ts`: Swedish common names for all 54 species (coverage-tested);
    8 tests. Swedish *content* (fact/when-how/give/protect) is T-127.
- **T-127 · Swedish species content translation** — *Claude + Director · L · `DONE` (first pass; native review pending) · deps: T-122 · [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)*
  - ✅ `lib/species/content.sv.ts`: fact/when-how/give/protect in Swedish for all 54 species,
    registered in `CONTENT_BY_LOCALE`; `content.sv.test.ts` (4 tests: full parity, no orphans,
    all fields, Swedish honesty rule). **Status `machine` — native review required before sv
    ships (T-125)**; `sv` stays not-live in the coverage matrix until reviewed.
- **T-124 · EU locale coverage matrix + status tracking** — *Claude · S · `DONE` · deps: T-122 · [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)*
  - ✅ `lib/i18n/coverage.ts`: `LOCALE_STATUS` (missing/machine/reviewed) for all 24 locales;
    `isLiveForUsers`/`liveLocales` (reviewed-only gate), `translationProgress`; 5 tests. en
    reviewed; sv in progress (not live until T-127 + native review). Per-species/field
    granularity can extend this when content translation lands.
- **T-125 · Per-locale review gating + translation ops** — *Director + Claude · M · `SUPERSEDED as a release blocker` (T-177) · deps: T-124 · [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)*
  - Translation workflow (MT seed → **native review**, never raw MT for give/protect); a locale
    ships for a country only when reviewed. Per-market rollout order. **Director-gated.**

## F13.3 — Mother-Tongue Dual Display (opt-in)
**Goal:** let a user read species content in the app's primary/country language **and** a second
language of their choice **at the same time** (not by switching) — for immigrants who want to
cross-reference their mother tongue against the country language. Distinct from F13.1/F13.2's
single-active-locale model: this stacks two locales in the same view. **Off by default, Settings
only.**

**Scope resolved (Director, 2026-08-09):**
1. **Translation-quality policy:** machine translation is sufficient — **no native-review gate**
   before a language is offered in the secondary picker, give/protect included. This is narrower
   than F13.2's UI-language-switch policy (T-125, which still requires review before a locale
   becomes the *primary* app language) — dual display is explicitly a supplementary aid shown
   alongside the always-reviewed primary content, not a replacement for it. The one surviving
   requirement is **honesty labeling**: MT content is visibly tagged "machine-translated" so a
   user never mistakes it for reviewed advice (invariant #1). T-152 below records this; T-155 is
   downgraded from a blocker to an optional future quality pass.
2. **Language roster widened beyond the 24 EU languages:** add Sweden's actual top immigrant
   languages even where non-EU. Starter list (Director to confirm/reorder against real
   Statistics Sweden data): **Arabic (ar), Somali (so), Persian/Dari (fa), Pashto (ps), Kurdish —
   Sorani (ckb) + Kurmanji (kmr), Turkish (tr), Tigrinya (ti), Bosnian (bs), Serbian (sr),
   Albanian (sq), Russian (ru), Ukrainian (uk), Thai (th), Vietnamese (vi), Amharic (am)**.
   (Croatian/hr and Spanish/es already cover the EU-language side of former-Yugoslavia and
   Latin-American immigration respectively.) Several of these are **RTL scripts** (Arabic,
   Persian/Dari, Pashto, Sorani Kurdish) — the "24 EU languages are all LTR" assumption in
   [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md) no longer holds for this feature; T-157
   below is new work this creates, not an existing gap.

- **T-148 · Dual-language settings state (toggle + mother-tongue pick)** — *Claude · S · `DONE` · deps: T-120, T-124, T-156*
  - ✅ `lib/dualLanguage.ts` (16 tests): `DualLanguageSettings` defaulting to
    `{ enabled: false, secondaryLocale: null }`; `setDualEnabled` (disabling **keeps** the chosen
    language so re-enabling doesn't mean hunting through 40 languages again), `setSecondaryLocale`
    (rejects picking the app's own language — a no-op pairing), `needsLanguageChoice`.
  - ✅ `isDualActive(settings, primaryLocale)` is the single render guard, and **re-checks
    conditions that change after pick time**: the user can switch the app's primary language to the
    one they chose as secondary, and a content-less locale gains content when T-154 seeds it. Every
    failure mode degrades to normal single-language display, never a blank half.
  - ✅ `lib/dualLanguageStore.ts` (12 tests): parse/serialize + in-memory and AsyncStorage stores,
    mirroring `consentStore`. Defensive parse — only a literal `true` enables, and an unknown
    language code (dropped from the roster, or corrupt data) decays to `null` rather than reaching
    the renderer. Device-local, versioned key, no PII.
  - Pure state `{ enabled: boolean; secondaryLocale: ContentLocale | null }` (see T-156 for
    `ContentLocale`), default `{ enabled: false, secondaryLocale: null }` (invariant: no
    pre-enabled features). `secondaryLocale` must differ from the primary display locale
    (rejecting/ignoring the same choice — a no-op pairing). Enabling with no `secondaryLocale`
    chosen forces the picker rather than silently no-op-ing. Tests: default-off, same-locale
    rejection, persisted shape. Not yet in the data-export bundle (`lib/dataExport.ts`) — note the
    gap for when profile/settings export is extended (T-092); the primary locale override has the
    same pre-existing gap today.
- **T-149 · Dual-text formatting core (title "/" join, stacked body)** — *Claude · S · `DONE` · deps: T-148, T-157*
  - ✅ `lib/dualLanguageFormat.ts` (13 tests): `dualTitle` → `"Primary / Secondary"` with each half
    bidi-isolated (T-157), `dualSegments` → body paragraphs in reading order, `hasSecondary`.
  - ⚠️ **Deviation from the planned signature, deliberate:** the body returns *structured segments*
    rather than a `"a\n\nb"` joined string. An RTL secondary needs its own `writingDirection` and
    alignment, which only works if it's a separate `Text` element — a joined string would collapse
    both halves into one run and make the RTL half unstylable, defeating T-157. The title stays a
    string (single line, halves held apart by isolates instead).
  - ✅ Graceful degradation is the tested correctness property: missing / empty / whitespace-only /
    **identical-to-primary** secondary all collapse to ordinary single-language output — no dangling
    delimiter, no blank paragraph, no `undefined` on screen. The duplicate check matters in practice
    (many species names are identical across languages). Single-segment output means callers render
    dual and single-language content through one path.
  - `lib/dualLanguage.ts`: `formatDualTitle(primary, secondary)` → `"Primary / Secondary"`;
    `formatDualBody(primaryText, secondaryText)` → primary paragraph, then secondary paragraph
    (sequential, **not** interleaved sentence-by-sentence, per the brief). Graceful degradation is
    the core correctness property (invariant #1, honest — never a blank/`undefined` second half):
    secondary `null`/missing/equal-to-primary text → title/body render primary-only, no dangling
    delimiter. Bidi-safe when the secondary is RTL (T-157) — the "/" join must not visually corrupt
    either half. Pure + unit-tested (both present, secondary missing, secondary === primary, empty
    strings, RTL secondary).
- **T-150 · Wire dual display into the Species Card** — *Claude · M · `DONE` · deps: T-149, T-059, T-122*
  - ✅ `components/DualText.tsx` renders each half as its own `Text` with that half's writing
    direction/alignment, so an RTL paragraph reads correctly inside the otherwise-LTR card. The
    mother tongue is set apart by a left rule + muted colour — an aid beside the primary, never
    mistakable for one continuous paragraph.
  - ✅ `SpeciesCard` takes `secondaryContent`/`secondaryLocale`; the title uses `dualTitle` and
    fact/when-how/give/protect each go through `DualText`. Degradation is **per field**, so a
    partially-translated species shows the mother tongue for the fields that have it rather than
    all-or-nothing. `App.tsx` loads the secondary through the same repository seam, keyed by species
    id **and** locale so a slow read can't paint onto the wrong card or a just-changed language;
    the whole read is skipped when the feature is off (no cost to the default experience).
  - ✅ Machine-translated content carries a notice naming the language in its own script
    ("Svenska · Machine-translated"), shown once per card rather than repeated per section (T-152).
  - ✅ 6 new card tests incl. a real-Arabic case asserting the secondary gets `writingDirection:
    'rtl'` while the primary stays `ltr`, and give/protect appearing in both languages.
  - ✅ `SpeciesRepository.getContent` widened to `ContentLocale` (content exists in the wider
    roster; `listSpecies` stays on `Locale` since names follow the UI language).
  - `SpeciesCard` renders the common name via `formatDualTitle` and each body section (fact,
    when/how, give, protect) via `formatDualBody` when `dualLanguage.enabled`. Falls back to
    primary-only per species/field when the secondary locale has no content for that field —
    mirrors the existing English-fallback chain, just for the secondary slot. An RTL secondary
    paragraph gets its own text alignment/writing-direction (T-157) without flipping the rest of
    the (LTR) card. Selection-logic unit tests (picks the right content pair; handles a species
    missing secondary content entirely); on-device layout unverified per this repo's
    component-testing convention.
- **T-151 · Settings UI: toggle, language picker, "off" discoverability hint** — *Claude · S · `DONE` · deps: T-148, T-156*
  - ✅ New "Second language" section in `SettingsScreen`, toggle OFF by default. While off, a
    quiet **info box** (🌍 + one honest line) tells the user the option exists — no modal, no badge,
    no repeat nagging (invariant #4 spirit). It's replaced by the picker once enabled, having done
    its job.
  - ✅ Picker lists `dualDisplayLocales()` minus the app's own language, each row showing the
    language's **endonym** (Svenska, العربية, ትግርኛ) — someone looking for their language scans for
    its native name. Machine-translated languages carry an `MT` tag **at choice time**, not only
    later on the card, plus a one-line caveat under the list (T-152 honesty).
  - ✅ 6 tests incl. off-by-default + info-box-instead-of-picker, endonym-not-exonym, and that the
    app's current language is never offered as its own secondary.
  - ⚠️ **The picker is short until T-154 seeds languages** — only locales with real content are
    listed, since offering a language that would render nothing is exactly the dishonesty this
    feature is supposed to avoid. Today that means en/sv; each T-154 language makes it longer.
  - New Settings section (below `settings.language`) with the toggle OFF by default and a picker
    across the full `ContentLocale` roster (T-156: 24 EU + the priority immigrant list) once ON —
    grouped or ordered so the ~15 added languages don't bury the EU list. Uses the widened T-156
    coverage tracking, not `ALPHA_LOCALES` (the primary-language switcher's alpha-only set stays
    unchanged — this picker is additive, not a replacement UI-language list). While OFF, show one
    quiet, honest info row noting a second language is available — no modal, no repeat nagging, no
    red dot (invariant #4 spirit). Copy is honest about MT quality (machine-translated, not
    "translated") — ties to T-152.
- **T-152 · Translation-quality policy for the secondary language** — *Director + Claude · S · `DONE` · deps: T-124*
  - ✅ **Resolved (2026-08-09):** machine translation is sufficient for dual display — no
    native-review gate, give/protect included. Dual display is a supplementary aid alongside the
    always-reviewed primary content, not a replacement for it, which is why this is a narrower bar
    than T-125's UI-language-switch policy. Surviving requirement: secondary content **must carry
    a visible "machine-translated" indicator** (invariant #1 honesty) so it's never mistaken for
    reviewed advice. Recorded here and to be folded into
    [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md) as a documented exception to the "never ship
    unreviewed give/protect" rule, scoped explicitly to this supplementary-display feature.
- **T-153 · Extend content-honesty enforcement to the dual-display path** — *Claude · S · `DONE` · deps: T-152, T-066, T-156*
  - ✅ `contentHonesty.ts` keyed by `ContentLocale`; new `hasHonestyPhrasesFor(locale)`.
  - ✅ **The hole this closes:** `findRealtimeClaims` falls back to the *English* phrase list for an
    unknown locale, and English substrings never match Arabic or Tigrinya text — so a language
    shipped without its own banned phrases would pass the honesty suite **vacuously**, reporting
    "honest" without examining a word. A test now fails the build for any offerable locale missing
    its phrase list, so T-154 must add phrases alongside each language's content. A second test
    documents the trap directly (Arabic "here now" is *not* caught by the English list).
  - ✅ Invariant test: every offerable locale is either `reviewed` **or** carries the
    machine-translated notice — never unlabelled-and-unreviewed (T-152's one surviving requirement).
    Plus: a `missing`-status locale is never offered.
  - `contentHonesty.ts`'s real-time-presence-phrase check extends to every locale offered in the
    secondary picker (T-156 roster) as that locale's content lands; add a check that secondary
    content always carries the machine-translated indicator per the T-152 policy (labeling is
    enforced; review status is not — see T-152).
- **T-154 · Machine-translate species content into the full dual-display roster** — *Claude + Director · XL · `DONE` (16 immigrant + 20 EU languages; ga/mt cut — T-159) · deps: T-127, T-156*
  - ✅ **All 16 immigrant-roster languages seeded**, one push each, in immigrant-population order:
    Arabic, Somali, Persian/Dari, Tigrinya, Sorani Kurdish, Turkish, Bosnian, Serbian, Albanian,
    Russian, Ukrainian, Pashto, Kurmanji Kurdish, Thai, Vietnamese, Amharic. Each is 54 species ×
    4 fields plus common names, registered at `machine` status with its own banned-phrase list
    (required by T-153, else the honesty suite passes vacuously).
  - ✅ Picker now offers **18 languages** (en, sv + the 16). Scripts covered: Latin, Arabic (RTL),
    Cyrillic, Ge'ez, Thai — exercising the T-157 direction table for real.
  - ✅ Serbian was **derived** from Bosnian rather than translated afresh (same language system;
    the honest differences are script and jat reflex). Transliteration is mechanical; the
    ijekavian→ekavian pass used a curated word list built from the words actually present, since
    "je" is root-internal in many words (jesen, jezero, -anje nouns) a regex would corrupt.
  - ✅ **20 of the 22 remaining EU languages seeded**, one push each: Polish, German, Finnish,
    Danish, Croatian, Spanish, Dutch, French, Italian, Portuguese, Romanian, Greek, Hungarian,
    Czech, Slovak, Bulgarian, Lithuanian, Latvian, Slovenian, Estonian. Picker now offers **38
    languages**. `EXPECTED_SCRIPT` in the T-158 suite gained Greek and a Bulgarian Cyrillic entry.
  - Croatian was **derived** from Bosnian (same ijekavian Latin system — only genuine lexical
    divergences substituted, deliberately a short list). Slovak was **not** derived from Czech:
    the species nomenclature diverges (mlynárik/bělásek, záružlie/blatouch), so a mechanical
    conversion would have produced plausible-looking wrong names.
  - ✂️ **Irish (ga) and Maltese (mt) cut** — see T-159. 36 of the 38 roster locales ship.
  - The volume item flagged in INTERNATIONALIZATION.md, now spanning the 24 EU languages **and**
    the T-156 priority immigrant list (~39 locales total). Mirrors T-127's per-locale approach;
    registers each at `machine` status in the coverage matrix — per T-152, `machine` is sufficient
    to ship in dual display (unlike a primary-language switch, which still needs `reviewed`, T-125).
    Can stage language-by-language, immigrant-priority languages first per T-156's ordering. Not a
    blocker for shipping T-148–T-151 — the picker is usable (degrading gracefully) with just en/sv
    seeded.
- **T-159 · Irish and Maltese species content** — *Claude + Director · M · `CUT` (Director decision, 2026-08-10) · deps: T-154*
  - Blocked on a **names** problem, not a translation one. Most of the 54 Kronoberg species do not
    occur in Ireland and almost none occur in Malta, so there is no established Irish or Maltese
    common name for a large share of the list. Writing 54 plausible-sounding coinages per language
    and shipping them at `machine` status would put invented names in front of readers under the
    same label as the checked ones — the picker rule exists precisely to stop a language from
    rendering something that looks authoritative and is not.
  - ✅ **The sourcing step is now built, not pending research** — `pipeline/build_vernacular_names.py`
    plus `pipeline/vernacular/` generate `lib/species/names.<locale>.ts` from Wikidata taxon common
    names (P1843), falling back to the locale's Wikipedia article title. 13 offline tests
    (`pipeline/tests/test_vernacular.py`) pin the rules that matter: a "common name" equal to the
    binomial is rejected (both sources fall back to Latin when no vernacular exists), an explicit
    P1843 statement beats an article title, output is deterministic, and a **partial module is
    refused outright** — `contentInLocale` has no English fallback by design, so a locale missing
    names renders blank halves.
  - 🔴 **Remaining blocker is environmental, not technical.** `query.wikidata.org`,
    `en.wikipedia.org`, `www.teanglann.ie` and `api.gbif.org` are all refused (403 at the proxy
    CONNECT) by this session's egress policy, so the generator cannot run here; it exits 2 with a
    plain message rather than a traceback. Unblock by running it where Wikimedia is reachable and
    committing the output, or by widening the egress allowlist. WebSearch is *not* a substitute —
    it returns paraphrase, and mistranslated *clamhán* (buzzard) as "thyme" when tried.
  - ✂️ **Cut (2026-08-10):** Director's call is to leave Maltese unregistered and drop Irish for
    now. Neither locale is seeded, so both stay `missing` in `LOCALE_STATUS` and the picker simply
    does not offer them — no app change was needed, because that is already how the roster degrades.
    `contentLocale.test.ts` now pins this by name so a future half-seeding fails loudly instead of
    quietly putting coinages in the picker.
  - The generator stays on the shelf, tested and ready: if this is revisited, run it where Wikimedia
    is reachable and the names arrive sourced rather than authored. The remaining judgement call is
    unchanged — species with genuinely no Maltese name would still need dropping from the locale.
  - Both are EU official languages, so leaving them out is a real gap — but the honest failure mode
    is a shorter picker (the language is simply not offered), which is how the roster is designed
    to degrade.
- **T-160 · Seed species_content for every content locale** — *Claude · S · `DONE` · deps: T-154*
  - 🐛 **Found by inspection, not by a failing test:** the database held only en and sv (108 rows).
    `scripts/gen-species-seed.ts` imported those two locales by name, so the 36 locales T-154 added
    never reached Postgres. Invisible on the app's default `HardcodedSpeciesRepository` path, which
    is why the whole dual-language feature tested green while being broken against Supabase:
    `SupabaseSpeciesRepository.getContentInLocale` deliberately has **no** English fallback (the
    mother-tongue half must never quietly show a third language), so the secondary half would have
    rendered nothing for every locale but en/sv.
  - ✅ **No DDL was required.** `species_content.locale` is plain `text` with no check constraint —
    the 0004 schema already accepted these rows. This was a data gap, not a schema gap.
  - ✅ Generator now drives off `CONTENT_BY_LOCALE` / `NAMES_BY_LOCALE` instead of a hand-written
    locale list, so registering a locale is what seeds it — there is no second list to forget.
  - ✅ `supabase/migrations/20260810000001_seed_species_content_all_locales.sql` — 2052 rows
    (54 species × 38 locales), idempotent (`on conflict do update`), one transaction.
  - ✅ `pipeline/tests/test_seed_migration.py` (5 tests) fails the build if the migration and the
    registry ever diverge again, and checks quote-escaping by parity — an unescaped apostrophe
    would not raise, it would insert garbage via syntactically valid SQL.
  - 🐛 **The live DB was worse than assumed.** Once the Supabase connector was enabled, project
    `Nearlife` (subjdoiicfmiimtvlzsg, eu-central-1) turned out to hold **4** species_content rows —
    only `common-swift` and `barn-swallow`, in en and sv. `species` was complete at 54. So the
    original 0005 seed had only ever been partially applied; every locale was short, not just the
    36 new ones.
  - ✅ **en and sv applied and verified: 54/54 each, no null names, no empty fields.** These are the
    two primary UI locales (T-125), so the primary content path is now whole.
  - ✅ **Applied: en, sv, so — 54/54 each**, verified with no null names and no empty fields.
  - ⏳ **33 locales still unapplied.** Not a permissions or schema problem — a context one: the SQL
    must pass through the model's context to reach a tool call, and the remaining ~860 KB of compact
    upserts is roughly 240k tokens. Finish with `supabase db push`, where the file never enters a
    context, or apply per-locale across sessions.
  - Note for whoever finishes it: applying per-locale is safe in any order. Every statement is an
    idempotent upsert and `species` (the FK target) is already complete.
  - 🔎 **Migration history is out of step with the repo.** `list_migrations` shows 5 applied, with
    version stamps that do not match the filenames (e.g. `20260705183144` vs
    `20260705000001_harden_rls_auto_enable_grants.sql`) — they were applied ad-hoc via
    `apply_migration`, not `db push`. The un-recorded ones (`seed_species`,
    `seed_kronoberg_presence`, and this task's seed) are all idempotent, so a later `db push` is
    safe, but the history should be reconciled before anyone relies on it.
  - ✅ **T-146's DDL was missing from the live DB** and has now been applied: `species_content.fact`
    was still `NOT NULL`, so the mission-only rows T-146 exists to allow would have been rejected
    outright. `give`/`when_how`/`protect` remain `NOT NULL`, which is the intended shape.
- **T-165 · Offline-first collection writes (outbox + local source of truth)** — *Claude · L · `DONE` · deps: T-027, T-116*
  - 🔴 **Today a catch made without signal is silently lost.** `useCollection.spot/markCaught/help`
    call the store and end in `.catch((e) => console.warn(...))` — the write goes straight to
    Supabase, the failure is swallowed, `refresh()` never runs, so the UI does not update and
    nothing is queued. There is no retry and no local copy. `markCaught` is worse than a blind
    write: it does a read-modify-write (`selectOne` then `upsert`), so offline it fails at the read.
  - This lands on the exact moment the product cares most about. Invariant #4 keeps collect,
    catch-success and help clean of upsell; a tap that appears to do nothing and then loses the
    record is a far worse violation of that spirit than any upsell would be.
  - It also lands where the app is *actually used*: Kronoberg forests, wetlands and lake shores —
    precisely where signal is worst. Requiring the network at the moment of a catch inverts the
    product.
  - Fix: make the device the source of truth. Write to a local store (AsyncStorage, mirroring
    `consentStore`/`dualLanguageStore`) synchronously, render from it, and drain an append-only
    outbox to Supabase in the background with retry/backoff. Fall back to the current path only
    when the outbox is empty.
  - Merge is easy here and does **not** need a CRDT: a collection row is per-species with monotonic
    one-way timestamps (`spotted_at` → `caught_at` → `helped_at`, plus `prime_bonus`). Field-wise
    earliest-non-null-wins converges regardless of delivery order, which also makes the outbox
    safely re-drainable after a crash.
  - Note `InMemoryCollectionStore` is the fallback when Supabase config is absent — it loses
    everything on restart. Local persistence fixes that case too, so the app is honest offline
    rather than merely quiet.
  - ✅ `lib/collectionMerge.ts` (10 tests): field-wise earliest-non-null-wins, with commutativity,
    associativity and idempotence pinned as explicit tests — those three properties are the whole
    argument for not needing a CRDT, so they are asserted rather than assumed. `primeBonus` and
    `helpedKind` travel with the timestamp that won instead of merging independently; OR-ing
    `primeBonus` would award a bonus for a catch that never happened in the active window.
  - ✅ `lib/offlineCollectionStore.ts` (13 tests): local cache + append-only outbox behind the
    existing `CollectionStore` interface, so it drops in with no screen changes. Writes return
    immediately and **cannot reject**; a mid-queue failure drops only what the server accepted;
    draining twice is a no-op; corrupt cached JSON decays to empty rather than losing the session;
    reads never touch the network.
  - ✅ Wired into `components/useCollection.ts`. Mount order is now hydrate → render → sync, so the
    UI is correct from on-device state before any network work, and last session's undelivered
    writes drain in the background.
  - 🐛 Found while building: a boolean `syncing` re-entrancy guard made an explicit `sync()` a
    silent no-op whenever the fire-and-forget sync from a write was still in flight — so coming
    back online right after a failed write left the queue sitting until the next write happened to
    trigger it. Replaced with a serialised promise chain; three tests covered it.
  - `App.test.tsx` needed `AsyncStorage.clear()` in `beforeEach`: the collection now genuinely
    survives between renders, so it also survived between test cases.
  - ✅ **Drains on app foreground too** (`AppState` listener in `useCollection`, 3 tests in
    `components/useCollection.test.tsx`). Without it the outbox only moved on a write or a cold
    start, so a catch made in a forest would stay queued even after the user walked back into
    signal — they would have had to catch something else to push it out. `AppState` ships with
    React Native, so this added no dependency (a connectivity library like NetInfo would have).
  - Deliberately untested: that unmount calls `subscription.remove()`, and that the handler ignores
    non-active states. The effect returns `() => subscription.remove()`, so the first is React's
    cleanup contract rather than our logic; and React Native subscribes to `AppState` internally,
    so neither spying on the last subscription nor replacing `addEventListener` isolates ours —
    stubbing it wholesale hangs the render. Noted in the test file so the gap is deliberate rather
    than forgotten.
- **T-166 · Ship content per-locale instead of bundling all 38** — *Claude + Director · M · `TODO` · deps: T-160, T-057*
  - Content is already offline-first — it is bundled — but every user downloads **all 38 locales**
    (~761 KiB of field text) to read at most two. That is the cost of the current approach, and it
    grows with every locale added.
  - Preferred shape: keep the **primary** locale bundled so a cold install works with zero network
    (a nature app must not need signal at first run, and onboarding is the worst place to add a
    network dependency), and fetch the **secondary** dual-display locale on demand, caching it
    locally on first use. That keeps T-166 and T-165 consistent: device-first, network as a
    top-up.
  - Depends on T-160 completing: fetching a locale that is not seeded returns nothing, and
    `getContentInLocale` has no English fallback by design.
  - Cheap on the backend either way — see the storage/egress figures under T-057.
- **T-167 · v1 scope: all Nordic species, fauna and flora** — *Claude + Director · XL · `IN-PROGRESS` · deps: T-042, T-136*
  - 🔭 **Director decision (2026-08-11): v1 covers the five Nordic countries** — Sweden, Norway,
    Denmark, Finland, Iceland — showing as many genuinely encounterable species as possible, fauna
    and flora, with noise filtered. This supersedes the 54-species Kronoberg prototype (T-019) as
    the shipping catalogue; that set remains the curated quality benchmark.
  - **Why the 54 was never the ceiling:** Kronoberg alone has 3,018 recorded species, 1,295 with
    >100 observations and 425 with >1,000. Birds alone: 357 recorded, 179 with >1,000 observations
    against 17 in the app. Someone spotting a nuthatch finds nothing — a product problem, not a
    backlog item.
  - ✅ **Regions are now Nordic-wide and fetched, not guessed** (`gbif/counties.py`, 9 tests).
    Sweden's 21 counties stay checked in (verified, in use, and they double as the parser fixture);
    the other four countries resolve through `/geocode/gadm/<ISO3>/subdivisions` at ingest time.
    Hardcoding unverified GADM ids would not fail — it would slice occurrences by the wrong region
    and emit well-formed wrong data.
  - ✅ **Country filter derived from the GADM id** (`gbif/client.py`), replacing a hardcoded
    `country=SE`. Asking for a Norwegian region while filtering on Sweden returns zero rather than
    an error, so the two must never be able to disagree. Adds `GbifClient.subdivisions()`.
  - ⚠️ **"The ingest is now runnable" was wrong when written** (corrected by T-173: the first
    real dispatch died instantly on a signature mismatch). `build_presence.py` takes `--country <ISO3>` (Sweden keeps
    its checked-in regions and its existing filenames; other countries fetch subdivisions and write
    `presence_<taxon>_<ISO3>.json`), and the `Data pipeline` workflow gained a `countries` input, so
    it is a workflow_dispatch away rather than a code change. Previously `build_presence.py` was
    hardcoded to Sweden **and in no workflow at all** — the existing Swedish data had been generated
    off-repo.
  - ✅ **The load path is country-agnostic too.** Three defects would each have wasted the ingest
    *after* it ran: `load_datasets` fed `birds_NOR` straight into `TAXON_MAP` (KeyError); the
    loader inserted only Sweden's 21 counties, so every non-Swedish presence row violated
    `species_presence.region_id`'s FK and rolled back the whole transaction; and region names for
    fetched subdivisions fell back to their gid. Regions are now derived from the presence records
    themselves (`db_rows.regions_from_records`) — a country's ingest carries its own regions, so a
    presence row can never reference a region that was not inserted. `taxon_key_for` strips the
    ISO3 suffix and **raises** on one we never wrote rather than mis-keying the taxon.
  - ⏳ **Next, in order:** (1) dispatch `Data pipeline` with `countries: NOR DNK FIN ISL` — hours per
    country, which is why it belongs in Actions rather than a laptop or a chat session; (2) T-136 noise filtering, now per-country
    (Artdatabanken/Dyntaxa SE, Artsdatabanken NO, Allearter DK, FinBIF/laji.fi FI,
    Náttúrufræðistofnun IS); (3) content generation at scale; (4) T-166 becomes mandatory —
    bundling dies at this size.
  - 📐 **Scale to plan against:** Sweden alone is 11,908 species / 78,530 records. Five countries
    plausibly 20–30k distinct species. At 38 locales that is ~1M content rows and a few hundred MB
    — still inside the 500 MB free tier, but the end of shipping content in the app bundle.
  - ⚠️ **Content is the dominant cost, and the Director's bar is high:** generated everywhere, but
    rewritten into the card voice, from official sources, verified per species. The mammals pilot
    (157 species) shows the gap — its facts are Wikipedia lead sentences, and its give/protect are
    taxon templates rather than per-species advice. Meeting this bar across ~25k species is the
    single largest piece of work in the project and needs its own plan before it is attempted.
- **T-171 · Delete the superseded `pipeline.yml`; preflight the secrets** — *Claude · S · `DONE` · deps: T-167*
  - Two workflow files both declared `name: Data pipeline`, so the Actions sidebar listed the same
    entry twice with no way to tell which was which — and the wrong one has no `countries` /
    `content_scope` inputs, so picking it silently offers a different job.
  - `pipeline.yml` was the T-015 skeleton: it runs `pipeline/run.py`, which prints "skeleton OK"
    and returns. Harmless on its own — but it also carried `cron: '0 3 1 * *'` and a real
    `gbif.supabase_load` step, so it would have started writing to the production database
    unattended on the 1st of every month the moment `SUPABASE_DB_URL` was set. Deleted.
  - **The monthly refresh cadence is intentionally not carried over** (see T-172). A six-hour
    unattended GBIF ingest on a schedule is a thing to switch on deliberately, once the ingest has
    proven itself once by hand — not something to inherit from a skeleton.
  - ✅ `data-pipeline.yml` gained a **preflight step**: it prints which of the three secrets are set
    (names only, never values) and echoes the chosen inputs, in seconds. The load steps skip
    silently when their secret is missing, and until now that only became visible at the end of a
    multi-hour ingest that then had nowhere to write.
- **T-173 · `build_for_taxon` signature mismatch killed every ingest** — *Claude · S · `DONE` · deps: T-167*
  - The first real dispatch of the Nordic ingest (run 32116035308, `NOR`) failed in **one second**:
    all nine taxa raised `build_for_taxon() takes 2 positional arguments but 3 were given`.
  - T-167 threaded the region list through the function body and both call sites but never changed
    the signature. Sweden was broken by this too — the bug was not Nordic-specific, and the
    checked-in Swedish data predates it, so nothing showed.
  - **Why nothing caught it:** `build_presence.py` is almost entirely network I/O and had *no test
    file at all*. T-167's nine tests covered `counties.py` and the parser, which is what made the
    module look tested. `pipeline/tests/test_build_presence.py` now drives `build_for_taxon` with
    a fake client: it cannot check GBIF's answers, but it does check the function is callable as
    called and walks the regions it was handed.
  - Also removed three `regions or SWEDISH_COUNTIES` fallbacks. A country resolving to an empty
    region list would have silently ingested Sweden and written it under that country's filename —
    exactly the well-formed-wrong-data failure T-167 exists to prevent. Empty regions now produce
    an empty result, loudly.
  - ✅ **Confirmed working from the same run:** `[presence] country=NOR regions=19` — the GADM
    subdivisions endpoint resolves and Norway's 19 counties come back fetched, not guessed.
- **T-174 · Explain the connect failures that are configuration, not outages** — *Claude · S · `DONE` · deps: T-167*
  - The first Nordic load failed with `connection to server at "2a05:d014:415:500:…", port 5432
    failed: Network is unreachable` — which reads like the database is down, and is not. Supabase's
    **direct** host `db.<ref>.supabase.co` resolves to **IPv6 only**, and GitHub Actions runners
    have no IPv6, so a direct connection can never work from CI whatever the password is. Working
    that out from a raw traceback cost a round trip; it should not cost the next one.
  - `gbif/connect.py` (`connection_hint`, 6 tests) recognises the two connection-string mistakes we
    can actually hit and prints the fix. Both loaders now wrap `psycopg.connect` and append the
    hint. It stays silent on anything it does not recognise — a wrong password must not be reported
    as a network problem, and an unreachable *pooler* is a real outage, not a wrong choice.
  - Also corrects both loaders' docstrings, which recommended `pooler.supabase.com:**6543**` —
    transaction mode. psycopg3 promotes repeated statements to prepared ones and PgBouncer's
    transaction mode rejects them, which both loaders would hit on their `executemany` over
    thousands of rows. **Session pooler, port 5432** is the correct target.
- **T-176 · `Database migrate` workflow — apply migrations without the CLI** — *Claude · M · `DONE` · deps: T-160, T-174*
  - `supabase db push` needs the CLI and a linked project on a laptop, and the migration that
    actually matters (`20260810000001`, the all-locales content seed) is **1.5 MB** — far too large
    to move through a chat session. `.github/workflows/db-migrate.yml` runs the same job from
    Actions against `$SUPABASE_DB_URL`, so it is a dispatch rather than a local toolchain.
  - **Three modes, `plan` the default.** `plan` reports and never writes; `apply` runs each pending
    migration **in its own transaction** and records it; `repair` stamps versions as applied without
    executing them.
  - `repair` is not a convenience — it is required here. The live history was written by the MCP
    tool, which stamps its own timestamps, so six files' contents are applied under versions that do
    not match their filenames (e.g. `20260705000001` is live as `20260705183144`). Without repair,
    `apply` re-runs DDL that is already in place.
  - A version recorded in the database with no local file is **ignored, not reported as drift**: it
    is history from another tool, not work to do. Tested (`test_migrate.py`, 6 tests) because
    getting this wrong either re-runs DDL or silently skips the one migration that matters.
  - One transaction per migration rather than one for the batch: a failure then leaves that
    migration entirely unapplied *and* unrecorded, instead of half-done under a stamp claiming it
    succeeded.
  - ✅ **Validated against the live project** (run 32117992455, `plan`, wrote nothing). It reports
    **7 pending**, which confirms the diagnosis exactly: six are already live under MCP stamps and
    want `repair`; `20260810000001_seed_species_content_all_locales` has genuinely never run and
    wants `apply`.
  - That run also exposed a gap in the first cut: a mode alone applies to *everything* pending, so
    `repair` would have stamped the content seed as done without ever running it, and `apply` would
    have re-run six migrations of live DDL. Both modes now take an optional version list, and a
    version that is not pending **raises** rather than being skipped — silently ignoring a typo
    would report success having done nothing.
  - The `versions` input is free text, so it is passed through the environment rather than
    interpolated into the run command; `${{ }}` expands before the shell sees it, which would make
    a dispatch input executable. `mode` is a `choice` input and constrained to its enum.
- **T-177 · Director decision: v1 is Sweden, noise filter is the only quality gate** — *Director · — · `DONE` · deps: T-136, T-167*
  - 🔭 **Director, 2026-08-18, final:** v1 ships **Sweden only**, and **every species that passes
    the T-136 noise filter ships** — no per-species human verification, no review tier, no review
    queue. Content is treated as shipping-quality as generated. This supersedes the review gates in
    T-125 and T-155 as *release blockers*; they remain available as later quality work.
  - **The numbers that support it.** Of Sweden's 11,908 species the filter keeps **6,824 (57.3%)**
    and drops 5,084 — and the kept set carries **99.63% of all observations**. Everything dropped
    accounts for 0.37%. A human-verified tier was proposed and rejected: it would have bought
    encounter coverage the filter already delivers to within a third of a percent.
  - ❌ **Rejected on the way here:** a flat "≥10,000 observations = verified" tier. Testing it
    against the human-curated 54 showed it drops the **western honey bee**, the badger and the red
    wood ant, and verifies **zero arachnids** while verifying 39% of birds — observation count
    measures recording culture, not encounterability. Rank-within-taxon fixed that bias but the
    whole tier was then made moot by this decision. Recorded because the bias is real and will
    resurface anywhere occurrence counts are used as a proxy for "common".
  - **Scope effect:** ~25,000 species across 5 countries → **6,824 in 1 country**. Presence data is
    already ingested and loaded. NOR/DNK/FIN/ISL become v2.
  - ✅ **Also decided (T-178):** the dual-language second locale is **free**, and the full
    immigrant-language roster is v1 scope.
- **T-178 · Dual-language second locale is FREE** — *Director · S · `DONE` (decided 2026-08-18) · deps: T-154*
  - 🔭 **Director, final:** the second content language is **free for every user**. All content must
    be translated into the full immigrant-language roster at no charge. The €2 unlock is dropped.
  - A **€2 one-time unlock** was floated and rejected. Reasoning, kept because it constrains
    future monetization proposals: the dual-display roster is deliberately *Sweden's immigrant
    languages* (Arabic, Somali, Persian/Dari, Pashto, Kurdish ×2, Tigrinya, Bosnian, Albanian,
    Ukrainian…), per [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md). Pricing it means a
    Swedish reader gets the whole app for free while a resident who cannot read Swedish pays to
    understand any of it — charging for comprehension rather than for depth. It also sits against
    **invariant #2** ("mission never gated"): give/protect behind a language wall is gated for that
    user, whatever the flag says. And it adds a second axis to a deliberately one-axis model
    (Free → Full Game $9.99, [ECONOMY.md](ECONOMY.md)).
  - There is also **no enforceable distinction** between a Somali speaker who needs Arabic and a
    Swede who wants Spanish for fun — both just pick a second language in Settings. So the only
    implementable lines are free-for-all or paid-for-all.
  - **Monetization stays on one axis** (Free → Full Game $9.99) and grows through v2 region packs
    ("Norwegian species, in your language") — charging for *breadth*, never for comprehension.
  - **Consequence for the build:** the immigrant-language roster is now v1 scope, not a nice-to-have.
    Translating all shipped content into all 16 is required work — see T-179/T-180.
- **T-179 · Source facts per language instead of translating them** — *Claude · S · `DONE` · deps: T-178*
  - With the immigrant roster in v1 scope and free (T-178), every shipped species needs a `fact` in
    ~18 languages. Machine-translating 6,824 English facts per language is ~120k translations, and
    it produces *worse* prose than the alternative: **every Wikipedia edition already holds these
    species under the same scientific name**, written natively, under the same CC BY-SA we already
    attribute.
  - `fetch_extract(name, lang)` now selects the edition, so the per-species half of the translation
    job costs **nothing per species** — it is a fetch, not a generation. Only the templates
    (T-180) are actually translated.
  - `wiki_api_for()` validates the code rather than interpolating it: the language goes into a URL,
    so an unchecked value is a request to an arbitrary host. Locale forms reduce to their language
    (`pt-BR` → `pt`) because Wikipedia is keyed by language and `pt-BR.wikipedia.org` does not
    exist. 6 tests.
  - Returns None when an edition lacks the article rather than falling back silently.
    `species_content.fact` is nullable for exactly this (T-146) and give/protect are template-based,
    so a missing fact never gates the mission (invariant #2).
  - ⚠️ **Known quality caveat, not a blocker:** Swedish Wikipedia's species articles are largely
    Lsjbot-generated stubs ("*X är en art i familjen Y som beskrevs av Z 1857*") — accurate,
    correctly licensed, and duller than the English equivalents. Better to know this now than to
    discover it in the app.
- **T-180 · Localised give/protect/habitat templates + season phrasing** — *Claude · M · `DONE` (all 18 locales) · deps: T-178, T-179*
  - `give`, `protect` and the habitat half of `whenAndHow` are **taxon templates, not per-species
    text** — so ~46 strings translate all three fields for every one of the 6,824 shipped species.
    With facts sourced per language (T-179), `media/templates_i18n.py` **is** the translation job.
    Adding a language is one entry in `LOCALES` and nothing else.
  - **The season phrase is deliberately not a translated string.** English composes it — "from May
    to September" — and that breaks wherever a month inflects after a preposition. Each locale
    supplies **three** month lists, one per slot: Russian is the proof — "в мае" (list), "с мая"
    (from), "по сентябрь" (to) are three different forms of one month. A two-list model looked
    sufficient right up until a Slavic language was actually written out, which is the argument for
    doing the hard locales early rather than last.
  - **An unregistered locale raises rather than falling back to English.** Silently serving English
    to a Somali reader looks like success and is the failure the whole feature exists to prevent.
  - 11 tests, run over **every** registered locale — full taxon coverage, 12 months in both forms,
    no empty strings, both `{when}` and `{hint}` slots preserved, and content that differs from the
    English table (which catches a locale registered by copying English in as a placeholder).
  - ✅ `en` output is pinned to the original wording so the refactor cannot drift it.
  - ✅ **ar** and **so** written — the two largest immigrant-language communities in Sweden, and
    the two that most need this feature. These are conservation and access instructions, i.e.
    general prose; species *nomenclature* remains a sourcing problem (T-159), and nothing here
    invents a name.
  - ✅ **ru** and **uk** written next on purpose: they are the locales that exercise the
    three-form month model, so the design is proven by real inflection rather than by assertion.
    Output verified by hand — `с мая по сентябрь` / `в марте, октябре`, `з травня до вересня` /
    `у березні, жовтні`. Ukrainian takes the genitive in *both* range slots (з/до), Russian does
    not (с + genitive, по + accusative) — which is exactly why the two slots are separate fields.
  - ✅ **fa** and **tr**. Turkish stretched the model a third way: its case endings are
    vowel-harmonised suffixes on the month itself, so the three lists carry locative, ablative and
    dative forms and the range pattern is bare — `{first} {last}` gives `Mayıs'tan Eylül'e`. Persian
    does not inflect months at all, so all three lists coincide. One data model has now absorbed
    Germanic, Slavic, Turkic and Semitic-script languages without a special case.
  - ✅ **bs**, **sq**, **vi**. Bosnian takes the genitive in both range slots (od maja do
    septembra) and the locative in the list (u martu) — the Slavic pattern again; Albanian and
    Vietnamese do not inflect months at all.
  - 🐛 **Invisible-character guard added, then corrected.** A soft hyphen typed into the Bosnian
    reptile habitat rendered as nothing and would never have been caught by eye — the same class of
    bug as the Cyrillic `ј` found inside a Slovenian word earlier. The first fix stripped *all*
    zero-width characters and silently removed **92 ZWNJ from Persian**, where they are load-bearing
    orthography (`زمان‌های`). The test now bans only the meaningless ones (soft hyphen, ZWSP, BOM,
    word joiner) and explicitly permits ZWNJ/ZWJ, with the reason recorded in its docstring so the
    blanket strip is not attempted again.
  - ✅ **sr**, **th**, **am**. Serbian is written in **Cyrillic**, not Latin: it is the official
    script, and a Latin Serbian table would have been near-identical to the Bosnian one — two
    locales that differ only in a handful of words look like a copy-paste placeholder and would have
    passed the differs-from-English check while telling a reader nothing new. Thai and Amharic do
    not inflect months; Serbian follows the Slavic pattern (locative in the list, genitive in both
    range slots).
  - ✅ **ti, ckb, kmr, ps** complete the roster — **18 locales**, ~46 strings each, covering
    `give`, `protect` and `whenAndHow` for all 6,824 shipped species. RTL needs no special handling
    here — these are data strings; mixed-direction *rendering* is T-157.
  - 🐛 **Kurmanji shipped a doubled preposition for one commit**: the pattern prefixed `Li` while
    every habitat string already begins with `li`, giving "Li li perên daristanan". Every
    conformance check passed, because each string is correct in isolation — only the *composition*
    was wrong. A test now walks the composed sentence for every locale × taxon × season shape and
    rejects adjacent repeated words. The lesson generalises: per-field checks cannot see a
    composition bug.
  - ⚠️ **Confidence is not uniform across the roster.** ar, so, ru, uk, fa, tr, bs, sr, sq, vi, th
    are written with high confidence; **ti, ckb, kmr, ps, am** are plausible and grammatical but
    warrant a native pass before they are held up as polished. They are conservation instructions
    rather than nomenclature, so nothing here can invent a species name — the failure mode is
    stiffness, not falsehood. T-155 is the (non-blocking) home for that pass.
- **T-181 · `build_content` emits one row per (species, locale)** — *Claude · M · `DONE` · deps: T-179, T-180*
  - The step that actually uses T-179 and T-180. Before it, the pipeline emitted English-only rows
    and the free immigrant roster (T-178) had nothing to load.
  - `build_localized(species, taxon, client, locales)` fetches each locale's fact from **that
    language's Wikipedia** and takes give/protect/whenAndHow from that locale's templates.
  - **A missing article leaves the fact null and does not fall back to English.** Unlabelled English
    prose inside a Somali card is worse than no fact, and the card already handles an absent one
    (T-146). give/protect/whenAndHow are template-based, so they are present in every row whatever
    Wikipedia has — a language gap can never gate the mission (invariant #2). Tested explicitly.
  - `needsReview` is now **False** and `curationStatus` is `noise-filtered`, matching T-177: the
    filter is the quality bar, and leaving a review flag set would have implied a gate that no
    longer exists.
  - 7 tests against a fake client — no network — asserting the per-language fetch actually happens
    per language rather than being translated from one call.
  - ⚠️ Rows are now species × locales, which took a full run to ~20 hours. Solved by batching in
    **T-182** (~50× fewer requests); a full Swedish build now fits inside the job cap.
- **T-183 · The content loader must read each row's own locale** — *Claude · S · `DONE` · deps: T-181*
  - `build_content_rows` stamped every row with a single caller-supplied `locale`, from when all
    generated content was English. With per-locale items (T-181) that would have collapsed all 18
    languages onto the same `(species_id, locale)` dedupe key and kept whichever arrived first —
    **seventeen languages of work discarded by a load that reports success.**
  - Each item's own `locale` now wins; the argument survives only as the fallback for
    `content_*.json` payloads written before the field existed, which must still load as English.
  - 4 tests, including that a genuine duplicate *within* one locale is still skipped — the dedupe
    is still doing its job, it is just keyed correctly now.
- **T-182 · Batch the Wikipedia extract fetches** — *Claude · M · `DONE` · deps: T-181*
  - T-181 multiplied the build by the locale count: ~6,824 species × 18 locales ≈ **123k requests**,
    roughly **20 hours** at the client's polite pacing, against a 6-hour Actions cap. A single run
    could not finish and would be killed mid-taxon.
  - Fixed by **reducing** the work, not redistributing it: MediaWiki accepts **50 titles per
    query**, so the same build is ~2,500 requests — ~50× fewer, inside the cap, and far politer to
    Wikipedia than 123k individual hits. `build_localized` makes one batched pass per locale.
  - **Mapping the response back is what silently goes wrong.** MediaWiki keys pages by page id and
    reports normalisation and redirects in *separate arrays*, so a lookup by requested title loses
    every species whose article sits behind a synonym — and taxonomy is full of synonyms
    (`Parus caeruleus` → `Cyanistes caeruleus`). `map_extracts` follows both hops and chains them in
    the order the API applies them. 10 tests.
  - Every requested name appears in the result, mapping to None when there is no article, so the
    caller can distinguish "no article" from "never asked".
  - A failed batch costs that locale's facts, not the run. The **request count is pinned by a
    test**, because a regression to per-species fetching would pass every other test here while
    quietly restoring the 20 hours.
- **T-184 · GBIF species must adopt the curated id that already owns their key** — *Claude · M · `DONE` · deps: T-167*
  - The Norway run (32116983847) ingested for **1h48m**, then the load died in 4 seconds:
    `duplicate key value violates unique constraint "species_gbif_key_idx"` on
    `gbif_key=9705453`. **The whole transaction rolled back, so nothing persisted — not Norway, and
    not Sweden's 78,530 committed rows either.**
  - Cause: the curated 54 and the GBIF catalogue are **the same species arriving by two routes**.
    `great-tit` already holds gbif_key 9705453, and `species.gbif_key` is uniquely indexed
    (20260707000003), so inserting `gbif:9705453` for *Parus major* is a second row for one animal.
    `on conflict (id)` never fires because the ids differ. This would have hit most of the 54 —
    they are common Swedish species and GBIF has them all.
  - `adopt_existing_ids` resolves gbif_key → existing id before writing and rewrites the presence
    rows to follow. **The curated id wins**: 38 locales of hand-written content and the Storage
    photos are keyed to it, while the GBIF row only carries taxonomy and presence, which the upsert
    merges onto the existing row. 5 tests.
  - The unique index is *correct* and stays — one species, one GBIF key. The bug was the loader
    minting a second identity for a species that already had one.
  - ✅ Unrelated but confirmed by the same run: the photo upload succeeded again (54/54,
    `bucket already exists`), so T-119/T-168 are genuinely idempotent.
  - ✅ **Verified in production** (run 32129456489, ingest skipped, load only):
    `adopted 53 curated ids` / `loaded 21 regions, 11936 species, 78530 presence rows`. **Sweden is
    in the database** — the first successful load this project has had.
  - 🔎 **53, not 54, is the right number** and corroborates T-163 independently: `common-dandelion`
    is the one curated species with no GBIF presence row, because GBIF splits *Taraxacum officinale*
    into microspecies. The adoption count agreeing with a gap found months earlier is good evidence
    the mapping is doing what it claims.
  - ⏳ The Norway ingest itself also failed after 1h48m; cause not diagnosed — the error is ~1h48m
    back in a log the API's tail cannot reach. The artifact (9320514029) held **19 files against
    Sweden's 12 committed**, so **7 of 9 Norwegian taxa succeeded** and 2 failed. Norway is v2 under
    T-177, so this is not a v1 blocker.
- **T-185 · Document running on a phone over USB** — *Claude · S · `DONE` · deps: T-175*
  - T-175 documented the Expo Go path, which needs the phone and PC on one network with Node
    reachable — and the Director's firewall blocks exactly that. A QR code is not a usable
    instruction if it cannot connect.
  - Documents `adb reverse tcp:8081 tcp:8081` as the key move: it maps the *phone's* localhost:8081
    to the *PC's*, so Metro is reached down the cable and the network is not involved at all. No
    SSID matching, no firewall exception, no tunnel latency.
  - Two options, because they cost very differently: **Expo Go over USB** needs only platform-tools
    (~10 MB), while **`npx expo run:android`** needs Android Studio and JDK 17 (~4 GB) but produces
    a real dev build that exercises `expo-dev-client`, notifications and location as the store build
    will. `android/` is already gitignored, so prebuild does not pollute the repo.
  - Notes that `adb reverse` does not survive an unplug — a stale mapping is the usual cause of
    "Metro is not running" when everything else looks correct.
  - iOS from Windows is stated as impossible rather than left to be discovered: it needs Xcode.
- **T-186 · Per-user send slot — one cron cycle must not notify everyone at once** — *Claude · M · `DONE` · deps: T-063, T-131*
  - `canSendNow` only asked whether the hour was outside quiet hours, so **there was no jitter at
    all**: a cron firing at 09:00 would have notified every user in Sweden in the same instant.
    That is a load spike, and worse for this product it is a *predictable* one — a daily
    notification that always lands at 09:00 is a schedule, not the small surprise the app is for.
  - `lib/sendSlot.ts` derives each user's hour **from their user id**, not from an RNG. A random
    slot would move every cycle, so no test could pin it and a user's timing would wander day to
    day; a hashed one is stable per user, spreads the population uniformly across the 13 waking
    hours, and keeps the engine clock-free and deterministic. 11 + 5 tests.
  - **FNV-1a rather than a character sum.** Supabase user ids are UUIDs that differ only in their
    later characters, and an additive hash buckets those together — which would quietly undo the
    spreading the whole task exists for. Pinned by a test using ids sharing a 35-character prefix.
  - **At-or-after the slot, not exactly at it.** A cycle that is missed, delayed or fails
    self-heals later the same day instead of costing the user their notification; `maxPerDay` still
    holds it to one. Ordering is by position in the window, not clock number, so a window wrapping
    past midnight (22→02) correctly places hour 0 after hour 23.
  - `userId` is **optional** on `DueUser`: without it the user is eligible in any waking hour,
    which is the pre-T-186 behaviour and keeps the engine usable where no id exists.
  - The check lives in the engine rather than in `canSendNow`, because `sendSlot.ts` imports
    `isQuietHour` from `cadence.ts` and checking it there would make the two circular. `before-slot`
    is still declared in `BlockReason` — it is a cadence block like the others.
  - 📌 **Context: no notification is sent today at all.** `cron.job` is empty and the T-064 Edge
    Function does not exist; only `delete-account` is deployed. Doing this now means T-064 is built
    against a spread population from the start, rather than retrofitted after a launch-day spike.
- **T-187 · Vernacular names: stop showing the binomial as a common name** — *Claude · M · `DONE` (ingest is T-188) · deps: T-184*
  - `db_rows.py` set `common_name = scientific_name`, so all 11,936 loaded species render
    **"*Lutra lutra*" as though that were what people call an otter**. The card title is the most
    visible string in the app, and this is the last big gap in v1.
  - ✅ **`common_name` is now null when unknown**, never a copy of the binomial. A null is honest
    and lets the UI render the scientific name *as* a scientific name (italic, secondary); a copy is
    a quiet lie in the one string every user reads first.
  - ✅ `gbif/vernacular.py` + `GbifClient.vernacular_names()`. GBIF's
    `/species/{key}/vernacularNames` returns **every language in one call**, so this is 6,824 calls
    for all 18 locales rather than 18 passes. Accepts ISO 639-3 and 639-1 (GBIF uses both), prefers
    a `preferred`-flagged name, and **drops anything unmapped rather than guessing** — a name shown
    to the wrong reader is worse than no name. 10 tests.
  - ⚠️ **Coverage will be very uneven, by nature of the source.** Swedish is excellent (Dyntaxa
    feeds GBIF); the immigrant-language roster is near-empty for most species. That is not a
    failure: the card falls back to the scientific name, which is what a field guide in those
    languages prints anyway. Do **not** machine-translate species names to fill the gap — a
    fabricated vernacular name is exactly the failure T-159 refused for Irish and Maltese.
  - ✅ The ingest that uses this is **T-188**.
- **T-188 · Vernacular-name ingest, end to end** — *Claude · M · `DONE` · deps: T-187*
  - `build_vernacular.py` walks the **6,824 noise-filtered species** (the v1 catalogue per T-177),
    calls GBIF once per species, and writes `data/vernacular.json`. One call returns every language,
    so a single pass covers all 18 locales.
  - **Resumable by design.** ~6,824 polite calls is roughly 40 minutes; a failure at species 6,000
    must not discard the first 5,999. Results are written every 100 species and a re-run skips what
    is already recorded — *including* species recorded as having no name, because "GBIF holds
    nothing here" is an answer, not a gap to retry forever. One failing species is logged and
    skipped rather than ending the run.
  - **Coverage is reported per locale, and empty locales are printed as `0.0%` rather than
    omitted.** An absent line reads as "not checked"; an explicit zero reads as "checked, and there
    is nothing" — which for most of the immigrant roster is the true answer. Assumed coverage is
    how a gap becomes a surprise at launch.
  - Threaded end to end: `build_content.py` reads the file and fills each row's `commonName` for its
    own locale; `content_rows.py` carries it into `species_content.common_name`, normalising blank
    to NULL (an empty string renders as a blank card title, which is worse than the binomial).
    Absent vernacular data is not an error — every card still renders.
  - `Data pipeline` gained a **`vernacular`** input, ordered before content generation since the
    content step consumes its output.
  - 14 new tests (8 ingest + 3 content + 3 loader), all network-free.
- **T-189 · Milestone: the database is now the complete content source** — *Director + Claude · — · `DONE` · deps: T-176, T-184*
  - Director ran `Database migrate` twice on 2026-08-18 — `repair` for the six migrations already
    live under MCP-stamped versions, then `apply` for `20260810000001`. `species_content` went from
    **162 → 2052 rows** (38 locales × 54 species).
  - Combined with T-184's load (21 regions / 11,936 species / 78,530 presence rows), **every source
    the app needs is now in Postgres**: taxonomy, presence, content in all 38 locales, and 54 photos
    in Storage.
  - **This clears the T-057 seed gate.** The bundled `HardcodedSpeciesRepository` is no longer the
    more complete source, so injecting `SupabaseSpeciesRepository` no longer risks blanking the
    dual-language secondary half. That swap is the next app-side task.
  - Worth recording how long this took to become true: the load had **never once succeeded** before
    today. It was blocked in turn by a signature mismatch (T-173), an IPv6-only connection string
    (T-174), a curated/GBIF id collision (T-184), and a migration history whose stamps did not match
    its filenames (T-176). Each looked like the last one until it was fixed.
- **T-190 · The mammal habitat hint told readers to look for otters in meadows** — *Claude · S · `DONE` · deps: T-180*
  - The mammals pilot rendered *Lutra lutra* as "Active in your region year-round. Look for it **in
    woodland edges, meadows, and quiet cover**." That is not dull, it is **false** — and false in
    the one field the app can least afford it (invariant #1). Otter, beaver, water vole and seals
    all get the same line.
  - Cause is structural, not a typo: habitat hints are **per taxon**, shared by every species in it,
    so any hint naming only one kind of place is wrong for the members that live somewhere else.
    `mollusc` already had the right shape — "in damp, shady places and clean fresh water" — naming
    both rather than picking one.
  - Fixed by widening the mammal hint to include water, **in all 18 locales**. Regression test
    anchored in English, where the bug was found; the other 17 were widened by hand in the same
    commit and are covered by the differs-from-English conformance check.
  - 📌 **This is a mitigation, not the real fix.** The honest solution is *per-species* habitat, and
    GBIF already publishes it: `/species/{key}/speciesProfiles` returns `marine`, `freshwater` and
    `terrestrial` flags. That would let an otter get a water hint and a badger a woodland one from
    real data instead of a taxon average — filed as **T-191**.
- **T-191 · Per-species habitat from GBIF species profiles** — *Claude · M · `DONE` · deps: T-188, T-190*
  - T-190 stopped the mammal hint being *false*, but a hint naming every habitat a taxon might
    occupy is vague by construction — it is the average of a badger and a seal. GBIF publishes the
    real answer per species: `/species/{key}/speciesProfiles` carries `marine`, `freshwater` and
    `terrestrial` flags.
  - **Profiles are OR-ed, not voted on.** They come from several checklist datasets that disagree,
    and the costs are asymmetric: a false "aquatic" is a slightly odd hint, a false "terrestrial" is
    telling someone to look for an otter in a meadow — the exact bug this exists to fix.
  - Water wins when a species is both. An otter *is* terrestrial too, but the water hint is the one
    that sends a reader to the right place. **Absent profile data is never aquatic** — it falls back
    to the taxon hint rather than asserting a habitat nobody published.
  - One `habitat_aquatic` string per **locale**, not per taxon: an otter, a dragonfly and a water
    beetle all want the same sentence. 18 written, with the same conformance checks as the rest
    (non-empty, differs from English, no doubled words in the composed sentence).
  - Rides along in the T-188 pass rather than adding a second ingest — that loop already walks every
    shipped species and is already resumable, so this is a second call inside it.
  - 🐛 **Caught while wiring it: a resumable job whose record shape changed under it.** Entries
    written by the pre-T-191 version have names but no `_realms`, and `pending_keys` would have
    treated them as done — leaving every species fetched earlier permanently without habitat data,
    *invisibly*, because the file looks complete. `pending_keys` now keys on `_realms` rather than
    mere presence. Two older tests encoded the previous contract and were updated rather than
    deleted, since their intent (resume works; an empty answer is still an answer) still holds.
- **T-172 · Presence refresh: annual, 5 February, fully unattended** — *Director + Claude · S · `DONE` · deps: T-167*
  - 🔭 **Director decision (2026-08-18):** annual, and **no manual step** — "I might not be available
    every February." This overrides the manual-load gate originally proposed; a pipeline that needs
    someone present is a pipeline that stops the first year nobody is.
  - **Annual is the right cadence for a reason, not a compromise.** `build_presence.py` passes no
    year filter, so every run aggregates GBIF's entire historical record — decades. One more year
    adds a few percent to a huge base and will essentially never move a common species' month
    window. What *does* change on a yearly scale: range shifts (species crossing the occurrence
    threshold), GBIF backbone revisions (splits, lumps, re-keying), and retroactive bulk dataset
    publications. February catches all three, after the backbone release and year-end publications.
  - `cron: "0 3 5 2 *"`. Scheduled runs carry no inputs, so the ingest defaults to `SWE` and the
    vernacular pass is enabled by `github.event_name == 'schedule'`; the input is passed through the
    environment rather than interpolated into the shell.
  - ⚖️ **What replaces the human is T-192, not nothing.** Removing the gate removes the person who
    would have noticed a broken ingest before it overwrote good data — so the loader now refuses a
    load carrying far less data than the database already holds. Unattended does not mean unchecked.
- **T-193 · Wire the content loader into the pipeline** — *Claude · S · `DONE` · deps: T-181, T-188*
  - `gbif/supabase_load_content.py` existed since T-145 and was **in no workflow at all** — the same
    gap `build_presence.py` had (T-167) and the reason generated content could never reach the
    database however well it was generated. A script nobody runs is indistinguishable from one that
    does not exist.
  - Added after the species load, deliberately: `species_content.species_id` references
    `public.species`, so its rows have nothing to point at until that has landed.
  - **An empty content set is a no-op, not a failure.** It means `build_content.py` did not run this
    cycle (`content_scope: skip`, which is the common case), and failing there would redden a
    pipeline whose real work succeeded. A *failed* load still raises — the distinction is between
    "nothing to load" and "loading went wrong", which the unattended schedule (T-172) makes worth
    being precise about.
- **T-195 · Cover the supabase-js collection adapter** — *Claude · S · `DONE` · deps: T-165*
  - `supabaseCollectionStore.ts` sat at **56.6% statements / 28.6% branches** — the worst-covered
    file with real logic, and the one holding the user's catches. Now **93.3% / 100%**. Global
    coverage moved 90.58 → 91.02 statements and 83.13 → 84 branches, restoring headroom above the
    thresholds (90/80/85/90) that had shrunk to half a point.
  - **The branches that were missing are the ones that matter.** Every supabase-js call returns
    `{ data, error }` rather than rejecting, so a swallowed `error` looks exactly like an empty
    collection — the user's catches silently gone with nothing having failed. Worse since T-165: the
    offline store reads a throw as "stay queued, retry", so returning empty instead would make it
    drop the outbox believing it had been delivered. Both error paths are now pinned.
  - Also pins the column list and the `onConflict: 'user_id,species_id'` upsert key: a column
    dropped from the select becomes a silently-null field on every record, and a wrong conflict key
    duplicates rows instead of updating them.
  - ⚠️ **Attempted first and reverted: four more `useCollection` tests.** They pass individually and
    fail in-suite — the same order-sensitivity that already cost this file two tests. Its
    fire-and-forget writes are still resolving when the next test's `AsyncStorage.clear()` runs.
    Recorded so the next person does not spend the same hour: the logic underneath is covered by
    `offlineCollectionStore.test.ts` (13 tests), and the untested part is the thin React adapter.
    Making it testable means extracting the effect bodies, not adding more tests to that file.
- **T-196 · `species.common_name` must be nullable — and rows must match the schema** — *Claude · M · `DONE` · deps: T-187*
  - **A bug I introduced.** T-187 stopped `common_name` copying the binomial and sent NULL instead —
    right reasoning, tested — but `species.common_name` is `not null`, and the unit test asserted
    the *value* without knowing the *constraint*. The load then failed in production after a
    52-minute run: `NotNullViolation … Failing row contains (gbif:2426805, Rana temporaria, null…)`.
  - Fixed the way T-187 intended rather than by reinstating the lie:
    `20260818000001_species_common_name_nullable.sql` drops the constraint. The column was
    `not null` from when the only species were the curated 54, every one with a hand-written name;
    most of GBIF's 11,936 have no common name in any language. Same shape as `species_content.fact`
    (T-146) and nullable for the same reason — absent is a real state, and encoding it as a
    plausible-looking value is worse than encoding it as nothing.
  - 🛡️ **The real fix is the test that would have caught it.** A unit test on a row builder cannot
    see a database constraint, and no live DB is available here — but **the schema is in the repo**.
    `test_schema_nullability.py` parses the migrations for `not null` (and `primary key`, which
    implies it in Postgres), honours later `drop not null`, and asserts the loader never sends None
    for a required column. It reproduced the production failure exactly before the fix.
  - App side: `SpeciesRow.common_name` is now `string | null` and the mapper falls back to the
    scientific name, so a card always has a title. That fallback is honest **at the display layer** —
    it is the name we actually have — while the row still records that no common name is known,
    which is what T-187 was protecting. Blank strings are treated as absent.
- **T-197 · Move the consent age gate out of a component closure** — *Claude · S · `DONE` · deps: T-089*
  - "Minors can never enable analytics" (T-089, the minimal-data path) lived as two lines inside an
    untested handler in `App.tsx`. A **safety rule that exists only inside a component closure is
    one refactor away from disappearing without a single test going red** — and `App.tsx` sits at
    56% function coverage, so nothing was watching it.
  - `applyConsentChange(state, kind, value, analyticsLocked)` in `lib/consent.ts`, 6 tests.
  - **The lock is one-way, and that is the point.** A minor can always turn analytics *off*;
    blocking the toggle in both directions would trap someone with analytics on, which is the
    opposite of what a minimal-data path is for. Only analytics is age-gated — location and
    notifications are functional consents the app asks for openly.
  - Returns the **same object** when it refuses, so a blocked change costs no write to the consent
    store. `App.tsx` checks identity and returns early.
- **T-198 · `vernacular.json` does not survive between runs** — *Claude · S · `DONE` · deps: T-188*
  - `build_vernacular.py` is resumable **within** a run — it writes every 100 species and skips what
    is recorded — but the file lives only in the run artifact. A fresh run checks out a clean repo,
    finds nothing recorded, and re-fetches all 6,824 species (~52 min, doubled by T-191's profile
    call).
  - Not urgent, and deliberately not fixed by committing the file: the **database is the durable
    store**. Once `build_content.py` has consumed the names and the content loader has written
    `species_content.common_name`, the JSON is a cache. The chain only has to complete once per
    refresh, and the refresh is annual.
  - If it does become worth fixing, downloading the previous run's artifact at job start is the
    right shape — resumability across runs, without committing a derived 2 MB file.
  - **Done (2026-10-28):** `pipeline/restore_vernacular.py` runs before the fetch in
    `data-pipeline.yml` (job permission `actions: read`). It takes the newest unexpired
    `pipeline-data` artifact from another run and restores only its top-level `vernacular.json`,
    after a shape check. It never extracts archive paths to disk, and it never fails the job:
    without a usable artifact it falls back to a full fetch.
    - **Age cap: 30 days.** Resuming is for retries. A year-old file would make the February
      refresh skip every species and ship last year's names.
    - Known limit: each run re-uploads what it restored, so runs repeated more often than every
      30 days would keep carrying names forward instead of refreshing them. The schedule is
      annual, so this does not arise today.
    - It also runs for content-only re-runs, which then get names without a fetch.
    - Tested in `pipeline/tests/test_restore_vernacular.py`, including the step order in the
      workflow.
- **T-199 · Audit: do the four "critical rules" actually have tests?** — *Claude · S · `DONE` · deps: —*
  - CLAUDE.md names four rules that must get explicit tests: free-catch enforcement (T-075),
    catch-spot safety exclusions (T-049), NC-license filtering (T-042), honest copy (T-066).
    **None of them cited a task id in any test file**, so the claim was unverifiable by search —
    which is how a governance rule quietly stops being true. Audited each by behaviour instead.
  - ✅ **Honest copy** — well covered: `lib/contentHonesty.test.ts`, `shareSpecies.test.ts`,
    `pipeline/tests/test_content.py`, plus the honesty-phrase checks in every locale (T-153).
  - ✅ **Media licence filtering** — covered in `pipeline/tests/test_media.py`.
  - 🐛 **Occurrence licence filtering had NO test** — fixed here (`test_licence_filter.py`, 6 tests).
    The rule lives in exactly one place, the `license` params on `/occurrence/search`, and it is
    what makes commercial use lawful at all (DATA-SOURCING-LICENSING §1). The asymmetry with media
    is the dangerous part: a dropped *media* check shows up as a missing photo, while a dropped
    *occurrence* check shows up as nothing — NC records look identical to CC-BY ones once counted.
    Silent, legal, and discoverable only by reading the code.
  - ⚠️ **Free-catch enforcement is client-side only** — see T-200.
  - ℹ️ **Catch-spot safety (T-049) is not built at all** (no `catchSpot`/`hazard` anywhere). That is
    unbuilt scope rather than an untested rule, and it is E4 — but it should not be listed among
    rules that "get explicit tests" as though it were shipping.
- **T-200 · Free-catch enforcement is client-side only** — *Claude · M · `DONE` (applied + verified live 2026-10-28) · deps: T-075*
  - `profiles.free_catches_used` / `free_catch_season` exist, but **nothing on the server enforces
    them**: no RLS policy, no trigger, no Edge Function. All the logic is in `lib/freeCatch.ts`,
    which is well tested — and which runs on the user's device.
  - CLAUDE.md states this rule is enforced server-side. It is not. That is a gap between a stated
    invariant and reality, which is worth more than the paywall itself: the whole point of writing
    invariants down is that they can be relied on.
  - Practically: the 3-catches-per-season limit is bypassable by anyone willing to edit local state,
    so **Full Game revenue rests on client-side honesty**. Not urgent before launch, but it should
    be a deliberate decision rather than an accident — either enforce it in a trigger/Edge Function,
    or amend the invariant to say client-side and accept the leakage.
  - **Decision: enforce** — CLAUDE.md states it as a server-side invariant; the code now matches it.
    Worse than described above: the app's counter was plain component state, so **every restart
    reset it to 3** — the limit did not even hold on the device.
  - ✅ **Database** (migration 20261029000001): trigger `collection_enforce_free_catch` on the only
    door catches come through (`collection`, written under RLS by the offline outbox). A *new* catch
    — a row becoming caught, or a species from an earlier season caught again — locks the profile row
    `FOR UPDATE` (no double-spend from parallel syncs) and counts against the season; the 4th raises
    `free_catch_limit`. Re-saving an unchanged row is free (PostgREST upserts resend every column).
    The season comes from the **server clock** in Stockholm time (`public.season_key`, identical to
    `seasonKeyOf`), never the client's `caught_at`, so backdating cannot spend an old allowance.
    `profiles.full_game` added (server-only). **Column grants**: users may write only `user_id` /
    `home_region` on profiles — RLS limited the row, not the columns, so the counter and entitlement
    were client-writable.
  - ✅ **App**: the count is derived from the persisted collection (`freeCatchStateFrom`), so a
    restart cannot reset it. A refusal is a typed `CatchRefusedError`; the outbox drops that write,
    un-catches the species locally (it stays Spotted) and keeps delivering what was queued behind it
    — an ordinary failure is still retried. `test_free_catch_limit.py` pins the SQL limit to
    `FREE_CATCHES_PER_SEASON` and checks no user grant reaches the counter or the entitlement.
  - ✅ **Applied and verified live** (db-migrate run 9 = apply; run 11 = verify). `pipeline/db/verify.py`
    runs the rule as a throwaway `authenticated` user in one always-rolled-back transaction: catches
    1–3 ok, the 4th → `free_catch_limit`; pledging help on a caught species free; self-granting
    `full_game` and resetting the counter → `permission denied`; the app's `home_region` upsert ok;
    season boundaries in Stockholm time. All 12 hold. Re-run any time with **db-migrate mode=verify**
    — it writes nothing and, being CI, needs nobody to approve a database write.
- **T-201 · Push notifications: the whole chain is missing, not just the sender** — *Claude + Director · L · `DONE` (server live + verified 2026-10-28; on-device check is T-205) · deps: T-063*
  - The app's premise is a passive notification, and **nothing sent one**: `expo-notifications`
    asked for permission and threw the answer away; no token, no table, no Edge Function, empty
    `cron.job`. Four layers were missing; all four now exist.
  - **Director decision: FCM HTTP v1 directly, not Expo's push service** — one fewer account and
    service in the chain. The device registers its raw FCM token (`getDevicePushTokenAsync`), so
    **only Android is deliverable**; iOS would need the Firebase iOS SDK (out of v1 scope).
  - ✅ **Storage** (`20261028000001_push_notifications.sql`): `push_devices` (PK `user_id, token`;
    owner-only RLS for all four verbs) and `notification_log` (owner may read; only the service role
    writes). Both cascade on account deletion. **A device row *is* the opt-in** — the app deletes
    the user's rows when notification consent is withdrawn, so there is no second flag to drift.
  - ✅ **App** — `lib/pushRegistration.ts` (`syncPushRegistration` + `SupabasePushGateway`),
    `lib/permissions.ts` (`getDevicePushToken` creates the `nearby` Android channel first;
    `onPushTokenChange`), `components/usePushRegistration.ts` (runs are *chained* so a withdraw can
    never land before an in-flight register). App gates it on stored consent having loaded — acting
    on the all-off default would withdraw a consenting user on every launch. Onboarding now reports
    `notificationOutcome`; "Turn on nudges" + OS grant records notification consent.
  - ✅ **Sender** — `supabase/functions/send-notifications` is I/O only; who-gets-what is
    `lib/pushDispatch.ts` (`planSends`: Stockholm wall clock via Intl so DST is right, daily cap on
    the *local* day, a token shared by two accounts goes to the newest registration only, iOS
    dropped) and `lib/fcmAuth.ts` (RS256 JWT → OAuth token with WebCrypto, no Google SDK). Dead-token
    detection deletes rows only on `UNREGISTERED`/404/"registration token" — never on a generic 400,
    which could be *our* malformed payload and would unsubscribe everyone.
  - ✅ **One engine, two runtimes** — Deno needs `.js` specifiers, the app uses extensionless ones.
    `scripts/edgeShared.js` transpiles exactly the modules the function imports (TypeScript's own
    `transpileModule`, no bundler added) into `supabase/functions/_shared/lib`; a test fails if the
    committed copy drifts from the source. *Rejected:* duplicating the engine in Deno (two copies of
    the cadence rules would diverge); Deno sloppy-imports (unsupported by the deploy bundler).
  - ✅ **Schedule + auth** — pg_cron `send-notifications` at `7 * * * *` (hourly because T-186 spreads
    users over the waking hours; minute 7 to stay off the top-of-hour rush) posts via `pg_net`. The
    function runs with `verify_jwt` off (cron has no user JWT) and instead requires `x-cron-secret`,
    generated inside the migration into **Vault** and checked by a service-role-only SQL function —
    nobody ever handles the secret.
  - ✅ **Copy** — `push.title` "{name} is active in your region" / `push.body` "This is its season where
    you live." (en + sv; other UI locales fall back to English). Seasonal, never real-time — the
    catalog honesty test covers it. **Photo attached** when the species has one (the 54 of T-202).
  - ✅ **Verified live 2026-10-28**: function deployed (12 files, byte-identical to the repo); wrong
    secret → 403; dry run → 200; smoke run with a deliberately fake token → planned an in-season
    Kronoberg species, Google accepted the `FCM_SERVICE_ACCOUNT` key, FCM rejected the token as
    invalid, and the row was deleted (`deadTokens: 1`).
  - Body options for manual runs: `{"dryRun":true}`; `{"testUserId":"<uuid>"}` sends to that user
    now, ignoring slot and daily cap, and is not logged (it must not eat the real notification).
  - ⚠️ **Every user's region is Kronoberg** (`KRONOBERG_REGION`, now keyed by its GADM id `SWE.9_1`
    so the server can read it). Real per-county hometown resolution is **T-090** — until it lands, a
    user in Skåne is notified about Kronoberg's species.
  - ⚠️ Tapping a notification opens the app but **not yet the species card** — the id rides in
    `data.speciesId`; the deep link is **T-031**.
- **T-202 · Photos exist for 54 of 6,824 species** — *Claude · L · `DONE` (whole catalogue sourced + verified live 2026-10-29) · deps: T-119, T-177*
  - `build_kronoberg_media.py` sources photos for the curated 54 only, and `SpeciesHero` reads that
    bundled manifest. Every other species renders its category glyph.
  - The pipeline already knows how to do this — `wikimedia.py` fetches a licence-clear lead image
    at 400 px for any scientific name — so this is a scale change, not new capability: run it over
    the catalogue, upload to the `species-media` bucket, and read media from the database rather
    than a bundled module.
  - Cost check before running: 6,824 images at ~40–160 KB is roughly **0.4 GB** in Storage, against
    Supabase's 1 GB free tier. That is close enough to matter, so measure before uploading — and it
    may argue for hotlinking thumbnails or a smaller width for the long tail.
  - ✅ **`public.species_media`** (migration 20261029000002): one row per species — Storage URL of a
    ~400 px thumbnail + author + licence (CC0 / CC-BY / CC-BY-SA only) + Commons source page. A row
    with `url` null records "looked, no commercial-safe photo" so it is not re-queried every run.
  - ✅ **`pipeline/build_species_photos.py`** + **`species-photos.yml`**: Wikipedia lead image →
    licence check (`media/licenses.app_license`, shared with the curated job) → paced download
    with 429 backoff → Storage `species-media/<id>.jpg` → row. **Most-observed species first**, a
    time budget per run, commits every 25 — resumable across runs; weekly schedule until done,
    then it only picks up species a catalogue refresh adds. The curated 54 are seeded from their
    manifest first and never overwritten (their photos were hand-checked).
  - Budget: ~6,800 × ~40 KB ≈ 270 MB of the 1 GB free Storage tier.
  - ✅ **Verified** (run 40773817420, green, 3h08m, one run — no resume needed):
    - `species_media` records **all 6,824** catalogue species: **4,797 with a photo (70%)**, 2,027
      recorded as having no commercial-safe photo. Those keep the category glyph and are not
      re-queried weekly.
    - Licences: CC-BY-SA 3,199 · CC-BY 1,029 · CC0 569. Nothing else ships (invariant #8).
    - Storage measured: **4,797 objects, 330 MB** of the 1 GB free tier (invariant #7 holds).
    - The app sees them: Kronoberg's `region_catalogue` has a photo for 2,362 of 3,020 species
      (78%), and for **all of the 50 most-observed**. The misses sit in the long tail, as expected
      from most-observed-first ordering and Wikipedia's coverage.
- **T-215 · The app and the notifications use the catalogue photos** — *Claude · M · `DONE` (code + migration; photos appear as T-202's runs fill the table) · deps: T-202*
  - `SpeciesHero` and the notification image still read only the bundled 54. Read `species_media`
    (via `region_catalogue` / `describeSpecies` for the app, a join in `send-notifications` for the
    image) once T-202's runs have filled it.
  - ✅ `Species.photo` + `photoFor(species)`: the bundled hand-checked photo for the curated 54,
    else the database's, else null → glyph. `SpeciesHero` uses it, attribution included.
  - ✅ `region_catalogue` returns the photo columns (migration 20261029000003; drop + recreate,
    since a function's result columns cannot be altered in place) and `describeSpecies` fetches
    `species_media` for its ids — every card gets its photo in the same call, not one per card.
    `mediaRowToPhoto` never ships a recorded miss or a licence outside CC0/CC-BY/CC-BY-SA.
  - ✅ `send-notifications` attaches the catalogue photo to the push (bundled first), so the lock
    screen shows the animal for every species with a photo, not only the 54.
- **T-205 · First real push on a real phone** — *Director · S · `DONE` (2026-10-28) · deps: T-201*
  - Everything server-side is verified; what no test can show is the notification on a lock screen.
  - Steps: `google-services.json` in the repo root (never committed) → `npx expo run:android` with
    the phone on USB → go through onboarding and tap **Turn on nudges** → allow notifications. Then
    tell Claude, who triggers a `testUserId` run for your account and confirms the row.
  - Pass = a notification titled "<species> är aktiv i din region" (or English) arrives, with a photo
    when the species is one of the 54.
  - ✅ **Passed 2026-10-28 on a Samsung (Android), dev build.** "Erica tetralix is active in your
    region" arrived in the shade with the app in the background; tapping it opened the species card
    (T-031 verified on device). First attempt failed silently with the app *open* on a build from
    before T-031 — the foreground handler is what fixed that.
  - Found by the test: (1) the title used the **binomial** — the database has no common name for
    this species (T-210); (2) it came in **English** although the user had chosen Swedish, because
    the language override is not persisted and a reload reverted it (T-211). No photo: not one of
    the 54 (T-202).
- **T-206 · Deploy Edge Functions from CI** — *Claude + Director · S · `DONE` · deps: T-201*
  - T-201 was deployed through the Supabase connector. A change to the engine now needs a manual
    redeploy, or the server quietly runs old rules. A workflow running `supabase functions deploy` on
    push to `main` (when `supabase/functions/**` changes) closes that gap.
  - **Director:** create a Supabase personal access token (Account → Access Tokens) and save it as the
    GitHub repo secret `SUPABASE_ACCESS_TOKEN`. ✅ done 2026-10-28.
  - ✅ `.github/workflows/deploy-functions.yml`: on push to `main` touching `supabase/functions/**`
    (or by hand), regenerates the shared engine copy and fails if it differs from the commit, then
    `supabase functions deploy send-notifications --no-verify-jwt --use-api`. `delete-account` is
    left out on purpose — deploying it is T-093's decision, not a side effect of this workflow.
  - 🔧 **2026-11-13:** the Supabase CLI (installed as `latest`) began asking to confirm a deploy,
    and a CI run cannot answer, so the T-262 and T-263 deploys failed with nothing changed. Every
    deploy command now passes `--yes`.
- **T-207 · This Week still shows the bundled Kronoberg list** — *Claude · M · `DONE` · deps: T-090, T-078*
  - Found while building T-090: `ThisWeekScreen` renders `KRONOBERG_SPECIES` with the subtitle
    hard-wired to "Kronoberg", and onboarding's first Spotted card picks from the same 54. T-078's
    `thisWeekFromPresence` (live `species_presence`) is built and tested but never wired in.
  - So a user in Skåne now gets Skåne notifications (T-201 + T-090) but a Kronoberg This Week.
    Wire the screen to `regionPresence(hometown.id)` + the catalogue, with the county name in the
    subtitle, keeping the bundled list as the offline / preview fallback.
  - ✅ `components/useThisWeek.ts` + `lib/thisWeekLive.ts`: presence loads once per county; only the
    top `THIS_WEEK_SHOWN` (50) rows are described (name in the UI locale → English → binomial, plus
    "when & how"); the subtitle counts every active species. No hometown → bundled preview list.
  - ✅ New `SpeciesRepository.describeSpecies(ids, locale)` (bundled, Supabase and fallback impls).
  - 🐞 **Fixed: PostgREST's silent 1,000-row cap.** `fetchPresence` made one request, and a county
    has ~3,700 presence rows — most were dropped with no error. Every list read now pages (ordered,
    so pages are stable) and `in.(…)` filters go in chunks of 150.
  - 🐞 **Fixed: species with no curated category crashed "Find it nearby".** GBIF amphibians,
    reptiles, arachnids and molluscs have `category = null`; the minigame dispatcher had no game for
    them. `minigameCategory` maps by how the animal moves (frog/lizard → stealth, spider → trace,
    snail → spot & frame).
  - 🔁 **Ordering changed: most-observed first** (was rarer first, T-078). Over a real county the
    rarer-first list opened with species recorded once or twice — mostly nameless and the least
    findable. Observation count is the honest findability proxy; the notification engine's weighted
    sampling still gives the long tail its turn.
  - ⚠️ Onboarding's first Spotted card still picks from the bundled 54 — kept deliberately: they are
    widespread across Sweden and carry hand-written Tier-1 content.
- **T-208 · Almanac reads only the first 1,000 of 11,937 species** — *Claude · M · `DONE` · deps: T-207*
  - `fetchSpecies` is the one list read T-207 did not page: the Almanac gets an arbitrary 1,000
    species. Paging it naively means ~12k rows on every launch. Better: the Almanac shows the user's
    county (presence ids, like This Week) plus everything they have collected, described on demand.
  - Also: a card opened for a database species titles itself with `commonNameFor`, which only knows
    the bundled 54 — other species show the English/binomial name instead of the localized one
    `species_content.common_name` already holds.
  - ✅ **`public.region_catalogue(region, loc)`** (migration 20261028000002): presence + species +
    names in the locale (→ English → null) joined server-side, ordered (occurrences desc, id) — a
    total order, so the app pages it safely past the 1,000-row cap. ~70 ms for Kronoberg's 3,020.
    SECURITY INVOKER over public-read tables.
  - ✅ The Almanac lists **the user's county** plus every collected species the county list lacks
    (`lib/almanacCatalogue.ts`; the onboarding starter, or one dropped by a refresh) — a collection
    never holds species the Almanac cannot show. Preview mode lists the bundled set with no network
    read. `components/useAlmanacCatalogue.ts` reads the county once per county + language; a new
    catch only looks up the few extras. A failed read shows an empty Almanac, not a spinner.
  - ✅ **Card titles localize for database species**: `Species.names` carries the names the
    database supplied, and `commonNameFor` / `commonNameInLocale` read them after the bundled ones.
  - `listSpecies` is no longer used by the app; kept on the interface for now.
- **T-212 · Badges were designed for 54 species** — *Director + Claude · S · `DONE` (tiers per group, Director 2026-10-31) · deps: T-208*
  - Badges count over the Almanac's list, which is now the whole county (~3,000; ~300 birds in
    Kronoberg). "All birds spotted" went from a goal to practically unreachable. Decide the shape —
    e.g. tiered thresholds (10 / 50 / 100 birds) or "the county's 20 most-observed birds" — then
    Claude rebuilds `lib/badges.ts` to it. Deliberately not changed silently in T-208.
  - ✅ **Decided (Director, 2026-10-31): tiers per group. Built.** (`lib/badges.ts`)
    - **Group tiers:** each group present in the list gets bronze/silver/gold at **10 / 50 /
      150** spotted. A group of ≤ 150 also gets "all N" (`groupTiers`: 6 reptiles → "all 6";
      60 birds → 10, 50, all 60).
    - **Counting:** only species in the list on screen count, so a spot elsewhere never earns a
      tier here.
    - **Season opener:** earned by any spot in the current season (`seasonKeyOf`, the same
      seasons as the free catches).
    - **Overall spotted milestones** now reach 10 / 25 / 50 / 100 / 250 / 500, for an
      8,000-species catalogue. Helped milestones are unchanged.
    - **Screen:** `badgeStatuses` gives the screen everything it renders. Medal + group glyph,
      🏆 for "all", 🌱 for the season opener. Locked badges show progress ("3 of 10"). en + sv
      copy. No upsell (invariant #4).
    - 12 tests (9 logic, 3 screen).
- **T-209 · Onboarding runs again on every launch** — *Claude · S · `DONE` · deps: T-090*
  - `App.tsx` holds `onboarded` in plain `useState(false)`: nothing persists it, so every cold start
    replays welcome → age gate → location → notifications. Found while building T-031: a notification
    tap now queues behind a full re-onboarding before its card opens.
  - Persist completion (+ the age path, which gates analytics) device-locally like consent (T-088);
    the hometown is already persisted (T-090). Re-asking OS permissions must not be part of a relaunch.
  - ✅ `lib/onboardingStore.ts`: stores `{agePath}` only (never the birth year). A record without a
    valid age path counts as **not onboarded** — re-running onboarding is safe, silently treating a
    child as an adult is not. Storage failures degrade the same way.
  - ✅ App renders nothing until the record is read, so a returning user never sees the welcome
    screen flash; a stored `restricted` path re-locks analytics on every launch.
  - ✅ **Account deletion now clears the device too**: onboarding record + locked hometown
    (`HometownStore.clear`, reserved for erasure — the lock stops a *user* moving county, not the
    erasure of the account). Tests: relaunch skips onboarding; under-13 stays locked after restart;
    delete → welcome screen with both keys gone.
- **T-210 · Names and card content exist for 54 of 6,824 species** — *Claude · L · `DONE` (loaded + verified live 2026-10-28) · deps: T-177, T-178*
  - Found during T-205: `species_content` holds 2,052 rows = the curated 54 × 38 locales. None of the
    6,770 GBIF species has card content, and `species.common_name` holds the binomial for at least
    some of them ("Erica tetralix", not klockljung / cross-leaved heath). The August full-chain run
    (vernacular + content, all locales) either failed or never loaded — its outcome was never checked.
  - Investigate the run, fix whatever stopped it, load, and verify counts per locale. This is the
    v1 promise (T-177/T-178: every species, every language, free) and it is not met in the database.
  - 🔎 **Root causes** (run 32146425679, 2026-08-18 — red for ten weeks, unseen):
    1. **Content load died on its first curated species.** The species loader adopts the curated id
       for a GBIF key it already holds (`great-tit` for 9705453, T-184); the content loader did not,
       so the row for `gbif:9705453` broke the FK and rolled back **every species in every locale**.
    2. **Names were the binomial** because an early load wrote it into `common_name` and the upsert
       never updated that column again — 11,883 GBIF rows, all of them.
    3. **4 of 54 photos lost** to Wikimedia 429s with no retry.
    4. The generated data had a **14-day** artifact retention, so by the time anyone looked the
       four hours of generation had to be repeated.
  - ✅ Fixes: content rows for curated species are **skipped** (their hand-written 38-locale
    content wins over templates); orphan rows are split off and reported, and the load refuses only
    if >1% are orphans (mismatched runs). Species `common_name` = GBIF English vernacular for GBIF
    rows, null when there is none — and when a run skipped the name fetch, names are left alone
    except for clearing binomial copies (`species_sql(have_names)`); curated names never change.
    Photo download paced 1 s and retried on 429/503 honouring Retry-After. Artifact retention 90
    days. Workflow free-text inputs moved to env — which also fixed the **scheduled** run passing an
    empty `content_scope` straight into `build_content.py "pipeline/data/"` instead of `--all`.
  - ✅ **Verified** (run 40730729091, green, 4h28m):
    - Step times: vernacular 1h55m, content 2h28m, loads under 3 min. That is 1h30m inside the
      6 h job cap. A retry no longer pays for the vernacular step (T-198).
    - Species load: 21 regions, 11,936 species, 78,530 presence rows, 53 curated ids adopted.
    - Content load: 213,894 rows from 214,848 generated; 954 rows were kept as hand-written curated
      content. 0 duplicates, 0 orphans.
    - `species_content` covers **all 11,937 species in each of the 18 v1 locales**. The curated 54
      also keep their 38-locale set.
    - Facts with a citation per locale: sv 4,836 · en 4,694 · vi 4,323 · ru 2,888 · uk 2,536 ·
      tr 1,569 · ar 1,539 · sr 1,252. They are mission-only elsewhere, ~54 in am/ckb/kmr/ps/so/ti.
      These are Wikipedia's real coverage, never machine-translated (T-179).
    - Localized names: sv 5,419 · en 4,919 · ru 3,794 · uk 2,400 · tr 1,305 · ar 973 · sr 938.
      Low-coverage locales fall back to the English, then the scientific name.
    - `species.common_name` on the 11,883 GBIF rows: **0 binomial copies** (was 11,883). 4,865
      hold a real English name. 7,018 are null, so the app shows the scientific name.
    - All 54 curated photos were uploaded (were 50/54).
- **T-211 · The language choice is lost on restart** — *Claude · S · `DONE` · deps: T-123*
  - `localeOverride` in `App.tsx` is plain `useState`; a reload falls back to the device language.
    The push device row then re-registers in that language, so notifications switch language too.
    Persist it device-locally like consent (T-088).
  - ✅ `lib/localeStore.ts` (unsupported or corrupt value → follow the device). The app holds its
    first render until the stored language is read, so a Swedish user never sees an English frame,
    and push registration waits for it too, so the device row is not written in the wrong language
    first. Test: choose Svenska → restart → Swedish UI.
- **T-216 · The Impact screen says "this season" but counts all time** — *Claude · S · `DONE` · deps: T-081*
  - The subtitle reads "The help you've pledged this season", but `impactSummary` counts every
    Helped record ever. The community totals are season-scoped (T-081), so the two numbers
    disagree after the first season change. Either filter the personal summary to
    `season_key(helped_at)` or reword the subtitle. Filtering is the honest fix, since the
    community line is seasonal.
  - ✅ Filtered. `impactSummary(records, season?)` counts only pledges whose `helpedAt` falls in
    the season, with the same key as free catches (December joins the next winter). The Impact
    screen passes the current season, so its numbers match its subtitle and the community line.
    Without a season argument the function still counts everything, for any other caller.
    - 4 tests: season filtering, December grouping, the screen counting only this season, and
      the empty state when every pledge is from an earlier season.
- **T-213 · Turning notifications on in Settings never asked Android** — *Claude · S · `DONE` · deps: T-201*
  - Found while debugging T-205: the Settings switch recorded notification consent without the OS
    permission, so the device registered for pushes the phone then silently dropped — the user
    thinks they opted in and nothing ever arrives.
  - ✅ Switching notifications **on** now requests the permission first and records consent only
    if it is granted (already granted → no dialog). The handler reads consent from a ref, since the
    dialog resolves after the render that started it. Onboarding's grant path records directly (it
    already holds the permission). Test: OS says no → nothing stored; OS grants → stored.
  - Location has the same shape but no current effect — the hometown is derived once at onboarding
    and locked (T-090) — so it is left as is.
- **T-204 · The keep-alive did not keep the project alive** — *Claude · S · `DONE` · deps: T-203*
  - The T-203 job succeeded on Aug 27, Aug 31 and Sep 3 — and the project was **paused anyway** by
    Sep 7 (`status: INACTIVE`). Every run after that failed with `tenant/user … not found`, the
    pooler's answer for a paused project: **seven weeks of red runs that nobody saw.**
  - So a direct Postgres query through the pooler does **not** count as activity for Supabase's
    pause logic. The exact rule is not published and cannot be confirmed from here; the job now also
    makes a REST API request (`/rest/v1/species?select=id&limit=1`), the path the app itself uses
    and therefore the traffic Supabase is most plausibly watching. This is a corrected hypothesis,
    not a verified fix — the next few scheduled runs are the test.
  - The DB query stays, as the health check: REST proves the project is awake, the counts prove it
    still has data.
  - Project restored 2026-10-28 via the Supabase connector, ~53 days into its 90-day restore window.
  - ⚠️ **The real failure was the alert, not the query.** The design assumed a red scheduled run
    would be noticed; it was not, for seven weeks. A monitor whose failures land in an inbox nobody
    reads is not monitoring. Worth checking GitHub's Actions notification settings, so a failed
    scheduled run actually reaches someone.
- **T-203 · Keep the Supabase project from pausing** — *Claude · S · `DONE` (Director request) · deps: T-174*
  - Supabase pauses a free project after **7 consecutive days** without activity, and a paused
    project takes the app down with it. `supabase-keepalive.yml` queries the database on a schedule.
  - **Twice weekly (Mon + Thu), not weekly.** The pause threshold *is* 7 days, so a 7-day cron has
    zero margin — one delayed or skipped run and the project pauses. GitHub does not guarantee
    scheduled runs fire on time; under load they are delayed and occasionally dropped. Mon/Thu puts
    the worst-case gap at 4 days.
  - **It checks the counts, not just that it ran.** A project that is awake and empty is a worse
    state than a paused one, because nothing looks wrong from the outside — the app simply returns
    nothing. An empty or missing table fails the run, which is what makes this a notification rather
    than a log line. It is currently the project's **only continuous monitoring**.
  - Deliberately *not* a week-over-week comparison: growth and churn are T-192's judgement, made
    against a load. The only question here is whether the project is awake and still has data.
  - ⚠️ **GitHub disables scheduled workflows in a repo with no commit activity for 60 days —
    including this one.** A keep-alive that switches itself off during a quiet month is worse than
    having none, because it is silently trusted. Recorded in the workflow header; re-enable from the
    Actions tab, or push anything.
- **T-192 · Refuse a load that looks like a broken ingest** — *Claude · S · `DONE` · deps: T-172*
  - From the loader's point of view a partial ingest and a genuine decline are **identical**: both
    arrive as fewer rows. With a human in the loop that ambiguity was survivable; with T-172's
    unattended schedule it is not.
  - `check_load_sanity` refuses a load below **75%** of the current count, on species *and*
    presence separately — a taxon failing mid-ingest can leave the species list broadly intact while
    gutting presence, so one threshold would not have caught it. 75% tolerates ordinary churn, since
    GBIF lumps species at every backbone release.
  - **An empty incoming dataset never passes**, even against an empty database: it is the most
    dangerous case, recording success while loading nothing and leaving the next run to compare
    against a hollow baseline. An empty *database* passes anything — that is a new project, not
    evidence of a failure.
  - The refusal message names both numbers, so the Actions log is actionable without a re-run.
    8 tests.
- **T-170 · A partial ingest must not discard the whole run** — *Claude · S · `DONE` · deps: T-167*
  - `build_presence.py --all` returns 1 when *any* single taxon fails, and it deliberately keeps
    going so one failure does not lose the rest. But a non-zero step in Actions skips every step
    after it — so one timed-out taxon threw away the artifact upload, the Supabase load and the
    photo upload for a run that had already spent five hours succeeding at the other eight.
  - The four steps after the ingest now run under `!cancelled()`. Not `always()`: an explicit
    cancel should still stop the DB writes, since that is usually someone stopping a run they know
    is wrong.
  - The taxa that succeeded are already written to disk when the step exits, so loading them is
    strictly better than loading nothing. The load is an upsert, so the failed taxon simply arrives
    on the next run.
- **T-169 · Server-side key naming follows Supabase's new API keys** — *Claude · S · `DONE` · deps: —*
  - Supabase replaced the legacy `anon` / `service_role` JWTs with **publishable** and named
    **secret** (`sb_secret_…`) keys; the legacy pair now sits behind a "Legacy" tab and is marked
    deprecated. The client already used the new scheme (`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
    T-096) — only the server-side docs still told the Director to fetch a `service_role` key.
  - `$SUPABASE_SERVICE_KEY` keeps its name (renaming it would silently unset a configured CI
    secret) but now documents itself as taking a secret key. Nothing decodes the key — it is passed
    through in the `apikey` / `Authorization` headers — so the non-JWT format needs no code change,
    and legacy keys keep working for as long as Supabase honours them.
  - **Why a named secret key is the better one to issue:** it can be revoked on its own. The legacy
    `service_role` JWT can only be rolled project-wide, which is why the key exposed in an earlier
    chat session could not be cheaply replaced. Issue one key per consumer (`github-actions`) and a
    leak costs exactly that consumer.
  - Also corrected: `$SUPABASE_DB_URL` was described as "service-role", conflating a Postgres
    connection string with an API key. It is neither — it is the `postgres` role, which bypasses
    RLS for a different reason.
- **T-168 · Thumbnail tier: ship ~40 KB, link out for full size** — *Claude · M · `IN-PROGRESS` (pipeline + card done; bulk upload is Director) · deps: T-118, T-119, T-126, T-167*
  - 💾 **Storage forced the design.** At ~6,800 kept Swedish species a full-size photo each would
    fill the 1 GB Supabase free tier before Norway, Denmark, Finland and Iceland are ingested. A
    400px thumbnail is ~40 KB → ~270 MB for Sweden, leaving room for the rest. Invariant #7 holds.
  - ✅ **Commons does the resizing** (`iiurlwidth=400`), so the pipeline downloads ~40 KB rather
    than fetching a multi-megabyte original and shrinking it locally — much faster over thousands
    of species, and considerably kinder to Wikimedia.
  - ✅ `pick_image_urls` (4 tests) picks the shipped image and its full-size counterpart, falling
    back to the original when Commons returns no thumb (SVGs, already-small files): a large image
    beats a glyph on a card where a real photo exists. Returns `None` when there is no original at
    all, because a thumbnail with nothing behind it cannot be attributed — and attribution is a
    licence condition, not a nicety.
  - ✅ **Card hero is tappable** → opens the Commons file page (3 tests). The destination is a happy
    accident of the licence: the page holding the full resolution is the same page holding the
    author and licence, which is exactly what CC-BY / CC-BY-SA ask you to point at. `openURL`
    failure is swallowed — a dead link must not break a delight moment.
  - Full-resolution images are **never re-hosted**. Zero storage, zero egress, and no dependence
    on Wikimedia hotlinking policy for the images we serve.
  - ⏳ Remaining: regenerate the manifests at the new width and run the Storage upload (needs the
    service key — Director), then `media.*.ts` regeneration.
- **T-163 · Dandelion: aggregate the *Taraxacum* microspecies** — *Claude · S · `DONE` (Director chose (a), 2026-08-18) · deps: T-042*
  - GBIF splits *Taraxacum officinale* into hundreds of apomictic microspecies. Sweden's flora data
    holds **216 of them carrying 89,286 observations**, so the app either offered `Taraxacum
    piceatum` as something to spot, or showed a dandelion with a sliver of its real presence.
    Neither is what anyone means by *maskros*.
  - 🔭 **Director decision:** aggregate the microspecies into one card — option (a), over pointing at
    GBIF's aggregate key or dropping the species.
  - `gbif/aggregate_genus.py` merges configured genera per county, summing occurrences and unioning
    active months. Effect on the real data: flora records **23,555 → 22,680**, and dandelion becomes
    present in **all 21 counties with 89,286 observations** — one of Sweden's commonest plants,
    which is the truth a person would recognise.
  - **Configured, never automatic.** Collapsing any genus with many members would be a lie in the
    other direction: most genera hold species a person can genuinely tell apart. Only listed genera
    merge.
  - A genus whose target binomial is absent from the data is **left untouched**: the target's
    `speciesKey` is the app's species id, and borrowing a microspecies' key would produce an id that
    renames itself when the ingest reorders. 8 tests, including that `Taraxacum` cannot swallow a
    hypothetical `Taraxacumoides`.
  - Applied inside `build_presence.py` *before* meta is computed, so the reported counts describe
    what ships rather than GBIF's split. Takes effect on the next ingest.
- **T-164 · Review Supabase security advisories** — *Director · S · `DONE` (reviewed 2026-10-30; fixes in T-224) · deps: —*
  - `get_advisors(security)` reports 5 warnings on the live project. None are caused by the
    T-146/T-160 changes; recorded here so they are triaged rather than rediscovered.
  - `public.profiles` and `public.collection` RLS policies include the `anon` role. This is likely
    *intentional* — the app signs users in anonymously and only later links an email (T-133) — but
    it needs an explicit decision rather than an assumption, since tightening it would lock out
    every pre-link user. Not changed unilaterally.
  - Leaked-password protection (HaveIBeenPwned) is disabled in Auth — a dashboard toggle, Director's
    call, and relevant once email/password linking is live.
  - `cron.job` / `cron.job_run_details` warnings are Supabase-managed tables, not ours.
  - ✅ **Reviewed (Claude, 2026-10-30), with both advisor runs (security + performance).**
    - Every finding is triaged in **T-224**: fixed, or kept with a recorded reason.
    - **The anon-role question above is answered.** Supabase gives anonymous sign-ins the
      `authenticated` role; `anon` is a request with no session. Scoping the owner policies
      `to authenticated` (T-224) therefore locks nobody out, and the live verify proves it.
    - **Leaked-password protection does not apply:** the app has no passwords. Accounts are
      anonymous, and linking an email (T-133) only confirms the address by email. On Supabase the toggle
      also needs a paid plan (invariant #7), so it stays off.
  - Director: nothing to do unless email + password sign-in is ever added.
- **T-224 · Fix the actionable Supabase advisor findings** — *Claude · S · `DONE` (applied + verified live 2026-10-30) · deps: T-164*
  - From the 2026-10-30 advisor run (security + performance). Migration `20261030000006`:
    - **7 owner-only policies on `collection` / `profiles`** evaluated `auth.uid()` once per
      row (`auth_rls_initplan`). They are rewritten as `(select auth.uid()) = user_id`, which is
      evaluated once per query, and scoped `to authenticated`.
    - This is not a lockout: Supabase gives anonymous sign-ins the `authenticated` role. The
      `anon` role is a request with no session at all, which matched no rows before either.
      The live verify proves both: an anonymous user's catches go through, and anon reads
      nothing.
    - Dropped 2 redundant indexes: `collection_user_idx` (covered by the unique
      `(user_id, species_id)`) and `species_presence_region_idx` (covered by the primary key
      `(region_id, species_id)`).
    - 3 static guards: every dropped policy is recreated, each one is owner-only with the
      cached uid, and writes keep their `with check`.
  - Left as is, with reasons:
    - `households` / `household_members` have RLS with no policies: deliberate; only the
      SECURITY DEFINER functions touch them (T-102).
    - The household functions and `community_impact` are callable SECURITY DEFINER functions:
      deliberate, they are the API. `community_impact` returns only totals, and anon reading
      them is a verify check.
    - `pg_net` sits in `public`: the extension cannot be moved in place, and recreating it
      would break the notification cron. Its functions live in schema `net` anyway.
    - The unindexed FK on `species_presence.species_id` only matters when a species row is
      deleted (a rare pipeline operation), not worth ~6 MB of index.
    - `species_taxon_group_idx` (unused, 0.3 MB) is kept for the pipeline's group queries.
    - `cron.*` warnings come from Supabase-managed tables.
  - ✅ **Applied + verified live (2026-10-30).**
    - db-migrate applied `20261030000006`, and the live policies now read
      `(( SELECT auth.uid() AS uid) = user_id)` `to authenticated`.
    - Verify run 41121612142 passed every check. That includes an anonymous user's catches up
      to the free limit (the `authenticated` path) and "anon reads no collection rows".
- **T-225 · The noise filter never reached the app** — *Claude · M · `DONE` (applied + verified live 2026-10-31) · deps: T-136, T-194 · invariant #1*
  - Found 2026-10-31 while sizing T-194. The T-136 filter decides `catalogue.json`, which drives
    names, content and photos. But the loader writes **presence for every recorded species**,
    and `region_catalogue` (the almanac and This Week) serves whatever has presence.
  - Live: 11,936 species have Swedish presence, and 5,105 of them fail the filter (4,497 local,
    608 with < 25 records). The likely escapees, vagrants and misidentifications are shown as
    "active in your region this season", which breaks invariant #1.
  - Fix: `species.in_catalogue`, set by the loader from the filter verdict. `region_catalogue`
    and the notification sender serve only catalogue species, enforced in the database so no
    client path can show them. Tests and a live verify check.
  - ✅ **Built (2026-10-31).**
    - **Loader:** `gbif/db_rows.py` gives every species row `in_catalogue`, from the same
      `classify` on the same signals as `catalogue.json`. A test pins the two together.
      `supabase_load` writes the flag on every run.
    - **Database:** migration `20261031000001` adds the column and fills it once with the same
      thresholds in SQL. A test pins those numbers to `noise.Policy`. Curated species always
      ship. Presence is readable by users only for catalogue species (RLS).
    - **What inherits the rule:** `region_catalogue` runs with the caller's rights, so the
      almanac and This Week inherit the rule with no app change. The app's full species list
      filters on the flag.
    - **Notifications:** the sender uses the service role, which bypasses RLS, so it joins
      `species!inner(in_catalogue)` and filters explicitly. It also gained a stable order for
      its paged read.
    - **Species table:** stays readable, so a collected species' card still loads if it later
      leaves the catalogue.
    - **Live verify:** 3 checks (anon sees no presence outside the catalogue; catalogue
      presence is readable; `region_catalogue` serves catalogue species only).
    - 6 tests (2 loader, 2 SQL guard, 1 app gateway, plus the T-194 rule).
  - ✅ **Applied + verified live (2026-10-31).**
    - db-migrate applied `20261031000001`: 8,080 species are `in_catalogue` (the filter's 8,064
      plus the curated set) and 3,857 are not.
    - Verify run 41194816058 passed every check, including the 3 catalogue checks.
    - Kronoberg's list as an anonymous user went from 3,020 to 2,914 species.
    - The redeployed notification function answered the 11:07 cron with HTTP 200.
- **T-226 · Play screenshots from the real app** — *Claude · S · `DONE` · deps: T-097 · [PLAY-STORE-LISTING](launch/PLAY-STORE-LISTING.md)*
  - Play requires screenshots that show the app as it is, and the first device build isn't out
    yet. The app's web build is walked through onboarding in Kronoberg by Playwright
    (`scripts/store-assets/screenshots.js`) at 1080×1920: first sighting, This Week, a species
    card, the catch, Almanac, Counties, the store, in sv and en. Button labels are read from
    `lib/i18n`, and `__tests__/storeScreenshots.test.js` checks each exists in both languages.
  - The live catalogue and photos are reachable only from CI (the sandbox proxy blocks
    supabase.co), so `.github/workflows/store-screenshots.yml` (manual) builds and shoots there
    and pushes the images to the `store-screenshots` branch. Chosen shots get copied into
    `docs/launch/store-assets/` after review.
  - `onNotificationTap` no longer throws where `getLastNotificationResponse` is unavailable (web);
    it still listens for taps. Tested.
  - ✅ Run twice: the first run exposed the blank species photo (T-227). Six shots per language are
    in `docs/launch/store-assets/screenshots/{sv,en}/`, numbered in upload order: This Week, a
    species card, the first sighting, a catch spot, Counties, the Almanac.
  - Left out on purpose: the store screen (Play billing doesn't exist on web, so it says purchases
    aren't available) and the catch-spot map (MapLibre is native only; the spot card shows
    without it). Shots of those come from the first phone build, if wanted.

- **T-227 · Species photo collapsed to a blank gap** — *Claude · XS · `DONE` · deps: T-215*
  - Found by the T-226 screenshots: on the species card and the first-sighting card the photo
    area was an empty 220px gap, while the same photo showed as an Almanac thumbnail. The photo's
    tap target sat in a centring wrapper with no width of its own, so it shrank to zero and the
    photo's `width: '100%'` resolved to nothing. Yoga lays out the same way on the phone, so this
    is not web-only. The tap target now stretches (`alignSelf: 'stretch'`); a test pins it.

- **T-228 · Privacy policy link in Settings** — *Claude · XS · `DONE` · deps: T-095*
  - Settings gets a "Privacy policy" row opening https://nytta-ai.se/nearby/privacy/ (Play and
    GDPR transparency expect the policy reachable from inside the app). Test the row and the URL.
  - ✅ "Privacy policy" / "Integritetspolicy" row under Your data, opening the URL from
    `lib/legal.ts` (one place for both public legal URLs); a failed open is ignored. Tested.

- **T-229 · Bottom buttons hidden under the Android navigation bar** — *Claude · XS · `DONE` · deps: T-141*
  - Found on the Director's phone (first internal build): "Start exploring", "Find it nearby" and the
    tab bar sat under Android's navigation buttons. Android 15+ and Expo SDK 57 draw apps edge to
    edge, so the app must inset itself. New `AppRoot.tsx` (now the registered root) wraps App in
    `react-native-safe-area-context` with the bottom and side edges; every screen renders inside
    App and there are no RN Modals, so one root inset covers them all, on iOS's home indicator too.
    The top edge is left out because screens already pad below the status bar.
  - `react-native-safe-area-context` ~5.7.0 is the SDK-57 bundled version (Expo's standard for
    this, already expected by the SDK); it's native, so it reaches phones with the next build.

- **T-230 · "Machine-translated" label shown over English-only text** — *Claude · XS · `DONE` · deps: T-152*
  - Found on the Director's phone with Romanian as the second language: the Greylag Goose card said
    "Română · Machine-translated" while every field was English, because Romanian has content for
    only the 54 curated species (T-231). The label now shows only when the species has secondary
    content, so English is never passed off as the translation. Tested.
- **T-231 · Second-language content for the 20 EU languages** — *Claude · M · `DONE` · deps: T-180*
  - `species_content` has 11,937 species for en, sv and the 18 immigrant languages, but only the
    54 curated species for bg, cs, da, de, el, es, et, fi, fr, hr, hu, it, lt, lv, nl, pl, pt, ro,
    sk, sl (ga and mt have none). Cause: `pipeline/media/templates_i18n.py` has no entry for them,
    so `build_content.py` never generates their rows. Fix: add the 20 locales (months in three
    cases, season patterns, give/protect/habitat per taxon, aquatic habitat), regenerate content in
    CI and load it. Facts come from each language's Wikipedia as for every other locale (T-179).
  - ✅ `pipeline/media/templates_i18n_eu.py`: the 20 locales, registered in `LOCALES`. Season
    phrases follow each grammar (Polish "od maja do września", Finnish "toukokuusta syyskuuhun",
    Hungarian "májustól szeptemberig", French "d'avril", Italian "ad agosto"); a broken run of
    months uses a case-neutral list frame where cases would differ per month. The sentence refers
    to "the species", so pronouns agree with that word rather than a guessed animal gender. All
    existing locale checks pass for them (no doubled words, no invisible characters, aquatic hint,
    every taxon), plus new tests tying the list to the app's coverage table.
  - Director report (2026-11-01): after switching the app from English to Swedish the second language
    (Romanian) vanished. Checked: the setting survives the switch, and Romanian shows under Swedish
    for the species that have it (App flow test added); the cards without it are the T-231 data gap,
    no longer mislabelled since T-230. The content run now also fetches EU-language names
    (vernacular=yes), or EU cards would get text without species names.
  - Content run done (2026-11-02): every EU locale now has 8,080 catalogue rows; Wikipedia facts
    5,405 (el) to 6,238 (de), Croatian 831. Names stayed at 54: `gbif/vernacular.py` mapped only
    the original 18 languages, so GBIF's EU names were dropped at parse time, and the resumable
    `build_vernacular.py` skipped those species as done. Fixed: the 20 EU languages (639-1/-2/-3
    codes) are mapped, and each entry records the language set it was parsed for (`_langs`), so a
    larger set refetches. Names-only run, then a content run, follow.
  - ✅ Done (2026-11-02): names-only run, then a content run. Every EU locale has all 8,080 catalogue
    species with templates; facts (Wikipedia + T-235 translation) 5,405–6,238 per language except
    Croatian 831 (no Argos model); sourced names now e.g. fi 6,032, de 5,584, nl 5,503, da 5,045,
    fr 4,872, cs 4,115, pl 3,697, ro 796, el 795 (GBIF's own coverage per language; names are
    never translated).
  - Decided (Director, 2026-11-01): first "keep facts Wikipedia-only", then revised the same day:
    fill missing facts by free offline machine translation (T-235).

- **T-232 · Android back left the app from any screen** — *Claude · XS · `DONE` · deps: T-141*
  - Found on the Director's phone: the system back gesture/button closed the app instead of going
    back a screen. Screens are App state, not a navigation stack, so Android had nothing to pop.
    App now registers one `hardwareBackPress` listener that closes the topmost open layer, checked
    in the same order the render picks the screen (export, delete, counties, store, family,
    link-email, badges, impact, settings, tip, pledge, catch spot, minigame, paywall, species card,
    another county, another tab). It returns false only on the home tab, so Android leaves the app
    there as users expect; onboarding keeps the default. App flow test drives card, nested
    Settings → export, tab and the final exit.

- **T-233 · Android back during onboarding** — *Claude · XS · `DONE` · deps: T-232*
  - T-232 left onboarding on Android's default, so back mid-onboarding still closed the app (the
    Director hit it again). `stepOnBack` in `lib/onboarding.ts` steps back one screen; from the
    first sighting card it finishes like "Start exploring" (the sighting is recorded and both asks
    are answered); only the welcome screen lets Android leave. When the hometown screen was
    skipped (no county to confirm), back from the next step skips it too, or it would bounce
    forward again. Unit tests for the step rule plus an App flow test.

- **T-234 · English name shown as the second-language name** — *Claude · XS · `DONE` · deps: T-149*
  - Found on the Director's phone (Swedish app, Romanian second language): the heron's title read
    "gråhäger / Grey Heron", because the missing Romanian name fell back to English and was shown
    as if it were Romanian. The card now uses the second language's name exactly or nothing
    (`commonNameInLocale`). And the name now has a live source: catalogue species are read in the
    app language only, so the second language's `common_name` is carried on its content row
    (`SpeciesContent.commonName`, mapped from the DB row); without it, Romanian names loaded by
    T-231 would never have reached the card. Tests for both.

- **T-235 · Machine-translate missing second-language facts ($0, offline)** — *Claude · M · `DONE` · deps: T-231*
  - Director's decision (2026-11-01), revising T-179 for facts only: where a language's own
    Wikipedia has no article, translate the English Wikipedia fact (else the Swedish one, routed
    through English) with Argos Translate, an open-source model run on the CI runner. No API, $0.
    Covered by the "Machine-translated" label every second language already shows (T-152).
  - `pipeline/translate_facts.py` writes only NULL facts, so a native Wikipedia fact always wins;
    the content loader now keeps a stored fact when it loads NULL
    (`fact=coalesce(excluded.fact, …)`), so the annual run doesn't wipe translations, while a real
    article arriving later still replaces one. English and Swedish are never targets; a language
    with no Argos model is skipped (expected for some of so, am, ti, ckb, kmr, ps, bs) and keeps
    Wikipedia-only facts. Species names are never translated (they would be invented).
  - `.github/workflows/translate-facts.yml`: one job per language, after every successful Data
    pipeline run or by hand; tests pin the rules and keep the matrix equal to `TARGET_LOCALES`.
  - ✅ First run (2026-11-02, after the content load): 27 languages translated (e.g. Romanian 4,747
    facts, with Wikipedia now 5,597 of 8,080 catalogue species; German 6,238; Arabic 5,233; Persian
    5,383). Argos has no model for so, am, ti, ckb, kmr, ps, bs, hr, sr: those keep Wikipedia facts
    only (54–1,094). The ~1,850 species with neither an English nor a Swedish fact stay fact-less in
    every language. Re-runs after every Data pipeline run fill new gaps.

- **T-236 · Species names start with a capital** — *Claude · XS · `DONE` · deps: T-196*
  - Director's choice (2026-11-01): Swedish sources write names in lower case ("gräsand"), so This
    Week mixed "gräsand" with "Abborre" from curated data. The catalogue keeps names exactly as
    sourced; the app capitalises the first letter where names enter it (`asTitleName` in
    `lib/species/displayName.ts`, applied in the repository row mappers and in
    `commonNameFor`/`commonNameInLocale`), locale-aware (Turkish i → İ), rest untouched
    ("Större hackspett"). Tested.

- **T-237 · Reviewer access code for Google Play review** — *Claude · S · `DONE` (app side reaches phones with the next build) · deps: T-217*
  - Play reviewers can't buy and the app has no password login, so they'd only see the free part
    (a rejection risk). Migration `20261101000001_reviewer_access.sql`: `reviewer_codes` (SHA-256
    hashes only, use budget, expiry) and `reviewer_redemptions`, both closed to clients;
    `redeem_reviewer_code(text)` (authenticated only, security definer) normalises the code,
    spends one use, and grants `full_game` + `all_regions` through `set_entitlement`, the purchase
    path, so every paid gate treats a reviewer like a buyer. Re-redeeming on the same account is a
    free no-op. Seeded with one code (25 uses, expires 2027-12-31); the Director holds the code.
  - App: Settings → Access code (only with a backend) → `AccessCodeScreen`, which sends the code and
    refreshes entitlements on success; Android back closes it. Tests: lib, screen, Settings row,
    static SQL checks, and six live checks in `db/verify.py`.
  - ✅ Applied and verified live (2026-11-01, db-migrate apply + verify: every rule incl. the six
    reviewer checks held); the seeded hash matches the code given to the Director.
  - Director: paste the App access text from PLAY-STORE-LISTING.md with the code.

- **T-239 · Almanac filter labels cut in half** — *Claude · XS · `DONE` · deps: T-057*
  - Found on the Director's phone: the chip row under Märken/Påverkan showed only the top half of
    its labels. The horizontal ScrollView sits in a column with the grid, which takes all remaining
    height, and Android shrank the row to make room. The row now has `flexGrow: 0, flexShrink: 0`
    (and centred chips); a test pins it. It is the app's only horizontal row.

- **T-238 · R8 code shrinking + obfuscation for Android release builds** — *Claude · XS · `DONE` (reaches Play with the next build) · deps: T-140*
  - Play Console flagged "DEX code optimisation below threshold — obfuscation 3%" (below 25% may
    limit visibility and publishing). Release builds shipped without R8. `expo-build-properties`
    (~57.0.8, the SDK-57 bundled version) now sets `enableMinifyInReleaseBuilds` and
    `enableShrinkResourcesInReleaseBuilds`; a prebuild check confirmed both land in
    `android/gradle.properties`. The native libraries (RevenueCat, MapLibre, Sentry, Expo modules)
    ship their own keep rules. Only the Kotlin/Java layer is affected; the JS bundle is Hermes
    bytecode either way. Device check of the next build covers it (purchases, map, crash report).

- **T-240 · Almanac: season filter and name search** — *Claude · S · `DONE` · deps: T-057*
  - Director's request (2026-11-04): find species faster. Season chips 🌱 Vår / ☀️ Sommar /
    🍂 Höst / ❄️ Vinter (meteorological seasons, Dec–Feb winter; `isActiveInSeason`) sit next to
    "Active this month"; picking one clears the other, since both are time windows. They apply to
    undiscovered cards too: a season reveals nothing.
  - Name search box (local, English, Latin and any carried names; case- and accent-insensitive,
    so "grahager" finds "Gråhäger"). Director's choice: it searches **spotted species only**, so
    typing a name never reveals a "?" card; the empty message says so. Tests in
    `lib/almanac.test.ts` and the screen test.

- **T-241 · "I saw…" sighting quiz: logic** — *Claude · S · `DONE` · deps: T-240*
  - Director's feature (2026-11-05): the user names what they saw by its exact name; the app shows
    four photos (the species + three lookalikes) and a right pick spots it, or praises them if it
    is already spotted ("Bra jobbat, du kan dina fåglar!"). Director's choices: **exact name, no
    autocomplete** (a typed name never leaks the county list) and **one try per species per day**.
  - `lib/sightingQuiz.ts`: `findByExactName` (local/English/Latin/carried names, case and accents
    ignored, whole name only, so "fågel" finds nothing); `pickLookalikes` (photo required; same
    genus, then same group active this month, then same group; seeded so a reopened quiz is
    stable); `quizOptions`; day-keyed attempts (`canAttempt`/`recordAttempt`, older days pruned)
    persisted on the device. It checks recognition, not presence: Spotted stays honour-based and
    catching stays location-checked. 6,187 of 8,080 catalogue species have a photo to quiz on.
- **T-242 · "I saw…" sighting quiz: screens** — *Claude · S · `DONE` (reaches phones with the next build) · deps: T-241*
  - "👁 Jag såg…" in This Week's link row and as a button in the Almanac, offered only where the
    user can collect (home county or an unlocked one), like spotting from This Week.
  - `SightingQuizScreen`: exact name → four photos with **no names** (a label would give the answer
    away) → result: new species spotted ("Rätt! … finns nu i din almanacka", analytics source
    `quiz`), already spotted praised per group ("Bra jobbat, du kan dina fåglar!"), or the right
    photo shown after a wrong pick. No match, no photo, or today's try used each get their own
    message. Photos via `photoFor`, so the curated 54 quiz with their bundled photos. Android back
    closes it. Tests: screen (6), App flow (name → pick → spotted in the Almanac).

- **T-243 · "Recognised" badges from the sighting quiz** — *Claude · S · `DONE` · deps: T-242*
  - Director (2026-11-05): yes to badges; spotting by tapping in This Week stays as the beginner's
    way in, the quiz is the way to prove you know a species.
  - Every correct quiz pick counts, new or already spotted (praise counts too). Overall milestones
    1/10/25/50/100 recognised; per-group tiers 5/25/100 (only rungs the county list can reach),
    shown only once the user has recognised something in that group so ten empty ladders don't
    crowd the Badges screen. Labels en+sv ("Kände igen 10 arter i quizet", "Kände igen 5 fåglar").
  - Recognitions are kept on the device (`AsyncStorageRecognitionStore`): a reinstall costs a few
    badges, no collection data. Account deletion now also clears them and the quiz's daily tries
    (the tries were missing from the device reset). Tests: badge rules, store, screen, quiz.

- **T-244 · Read the species card aloud** — *Claude · S · `DONE`, switched off by T-248 · deps: T-149*
  - Director's pick (2026-11-05) from the feature list: for people learning Swedish, hearing how
    "Nötväcka" is said; also for children and anyone who reads poorly. `expo-speech` (~57.0.1,
    SDK-57 bundled) uses the phone's own text-to-speech: on the device, offline, $0, nothing sent.
  - "🔊 Lyssna" on the card reads the name, fact, this-week, give and protect in the app language
    (sv-SE / en-GB voices); a second button "🔊 <endonym>" reads the second-language version, shown
    only when the phone has a voice for that language (else it would read Romanian in a Swedish
    voice). Tapping again stops; closing the card stops. `lib/readAloud.ts` (text, voice tags,
    voice check) + `components/ReadAloud.tsx`; Jest stub `__mocks__/expo-speech.js`. Tests: 10.

- **T-245 · Bird sounds: source, clip and host one recording per bird** — *Claude · S · `DONE` (first run: Species sounds workflow) · deps: T-220*
  - Director's pick (2026-11-05): bird song on the card, then a sound quiz. Coverage check first:
    iNaturalist has CC0 / CC BY / CC BY-SA recordings for 412 of 515 catalogue birds, every
    common one included. xeno-canto was rejected: nearly all of it is NC, and API v3 needs a key
    (DATA-SOURCING-LICENSING §5b).
  - `media/inat_sounds.py`: the taxon (exact name or synonym), then research-grade observations
    with a safe sound, most-faved first. The allow-list check runs again after the API filter.
    ffmpeg cuts the first 20 s to mono 64 kbit/s AAC with a fade (~110 KB).
  - `build_species_sounds.py` + `.github/workflows/species-sounds.yml` (weekly, resumable):
    re-hosts the clip at `species-media/sounds/<id>.m4a` and records it in `public.species_sounds`
    (migration 0027: same shape as species_media; a public read-only table; url null = no safe
    recording). Tests: 9, including a real ffmpeg cut.
- **T-246 · "Hear its song" on bird cards** — *Claude · S · `DONE` (native module: reaches phones with the next build) · deps: T-245*
  - `expo-audio` (~57.0.3, SDK-57 bundled; its manifest adds only MODIFY_AUDIO_SETTINGS, no
    microphone) plays the bird's clip. "🐦 Lyssna på lätet" sits under Read aloud on bird cards
    only. A tap plays, a second tap stops, and a finished clip rewinds; closing the card stops it.
    Below it is the credit "Inspelning: <recordist> · <licence> · via iNaturalist · förkortad",
    which opens the observation.
  - `lib/birdSound.ts`: the row → sound licence guard, the credit, and a session-cached source over
    `species_sounds` (one read per bird; "no recording" is cached, while a failed read is not, so
    a card opened offline finds its song later). Nothing renders until a clip is known, so a bird
    without one shows no button. Jest stub `__mocks__/expo-audio.js`. Tests: 13.
  - Cost: a play is ~110 KB of Storage egress, so the free 5 GB is ~45k plays a month. The clip
    could be cached on the phone if that ever gets close.
- **T-247 · "Guess the bird by its song" in "I saw…"** — *Claude · S · `DONE` · deps: T-246, T-242*
  - A second button on the "Jag såg…" screen, shown only when the county has birds with a
    recording. It plays one of them (birds active this month first) and the user picks it out of
    four bird photos, with the same lookalike picker as the photo quiz. The credit is shown but is
    not a link here, because the observation page names the bird.
  - Rounds are unlimited and the same bird never plays twice in a row. Hearing is not seeing:
    a right answer counts as recognised (T-243 badges) and never adds to the almanac, so the
    one-try-a-day rule for spotting is untouched.
  - `lib/songQuiz.ts` (candidates, seeded round); `SoundSource.withSound` reads which county
    birds have a clip, in chunks of 100, and fills the card cache. Tests: 11.

- **T-248 · Switch off Read aloud** — *Claude · XS · `DONE` · deps: T-244*
  - Director (2026-11-06): the phones' text-to-speech reads the cards too poorly to ship. The
    card no longer shows the button. `READ_ALOUD_ENABLED` in `lib/readAloud.ts` is the only
    switch; the component, its tests and expo-speech stay, so it can return when the quality does.

- **T-249 · Bird song is part of the Full Game** — *Claude · XS · `DONE` · deps: T-246, T-247*
  - Director (2026-11-06): bird song only with the Full Game (owned, Family, or a reviewer code;
    `freeCatch.fullGame`). Without it, neither the card's song button nor the "Guess the bird
    by its song" entry plays anything.
  - First hidden; shown disabled instead since T-250. The Store's Full Game line and both Play descriptions now say
    "unlimited catching and bird songs", so buyers know what they get.
  - The gate is in the app, as the depth tiers' is: clips are public files of free-licence
    recordings, so nothing of value is exposed by a determined client.

- **T-250 · Bird song shown disabled without the Full Game** — *Claude · XS · `DONE` · deps: T-249*
  - Director (2026-11-06) reversed T-249's hiding: keep the buttons, disabled, saying they are for
    the full product. Without the Full Game, a bird card with a recording shows "🔒 Lyssna på
    lätet" greyed out with "Ingår i Hela spelet" under it. "Jag såg…" shows "🔒 Gissa fågeln på
    lätet" the same way. Neither can be tapped, and no audio player is created.
  - Invariant #4 holds: the note is plain text, not a store link or a purchase prompt, and it sits
    on the card and the quiz's start screen, not on a collect, catch-success or help moment.
    Birds without a recording still show nothing (an honest lock covers something that exists).

- **T-251 · Launch guide fixes: real Cloud project, products after the closed test** — *Claude · XS · `DONE` · deps: T-097*
  - The guides named the Google Cloud project "nearby-nearlife", which is a test fixture's
    placeholder, not the Director's project. They now say how to find the real ID (Firebase →
    Project settings).
  - Play keeps **Monetize with Play** closed for a new personal account until the 12-tester,
    14-day closed test has run (Director, 2026-11-06). Products (Step 4), the RevenueCat import
    and the test purchase move after it. The service account and the webhook can be done before.

- **T-252 · Offline notice** — *Claude · S · `DONE` · deps: T-129*
  - Director (2026-11-10): offline, "Denna vecka" still lists species but every card is empty.
    The app should say up front that it is offline and cannot be used.
  - `lib/connectivity.ts`: one request to the server (`/auth/v1/health`, 6 s timeout). Any HTTP
    answer counts as online, and only no answer counts as offline. That asks "can we reach our
    server?" directly. It also catches Wi-Fi without internet, and it needs no new native module
    (NetInfo was the alternative, and its answer is less useful).
  - `components/useConnectivity.ts`: checks at start and on every return to the foreground. While
    offline it checks every 15 s, so the notice clears by itself. Nothing is polled while online.
    The first frames never flash the notice.
  - `components/OfflineScreen.tsx` replaces the app while offline: "📡 Du är offline · Nearby
    behöver internet…", plus **Försök igen** and **Fortsätt utan nät**. The second exists because
    catch spots are cached for use outdoors without signal (T-068). That choice lasts until the
    connection is next seen. Tests: 11.

- **T-253 · Quiz: never two options with the same picture** — *Claude · XS · `DONE` · deps: T-241*
  - Director (2026-11-10): "Jag såg… Älg" showed two identical moose photos, and the right-looking
    pick was marked wrong. Cause: *Alces americanus* is in the catalogue, and Wikipedia gives it
    the *Alces alces* photo (`Alaska_moose.jpg`). As a same-genus lookalike it was picked first.
  - `pickLookalikes` now keeps one choice per original photo file (`sourceUrl`; the re-hosted URL
    differs per species), starting from the answer's own. This also covers the song quiz. The
    test fixtures had given every species the same photo, which is how this got through; each
    fixture now has its own. Live data: 30 photo files are shared by 61 catalogue species.
- **T-254 · Catalogue: species that only share another's photo or are not Swedish** — *Claude · S · `DONE` (migration 0028 applied via db-migrate) · deps: T-253*
  - Found with T-253: some catalogue entries are synonyms or misfiled records rather than Swedish
    species (*Alces americanus*; pairs like *Gnaphalium/Omalotheca sylvatica*, *Cicerbita/Lactuca
    alpina*). Others carry a wrong photo, such as *Bombus norvegicus* showing *Veronica spicata*.
    Review the 30 shared-photo groups: merge synonyms, drop non-Swedish taxa, and re-source
    photos that show another species.
  - ✅ The review found a worse bug. The 0007 seed matched names with the cross cut off, so
    `mallard`, `blue-tit` and `whooper-swan` sat on hybrid GBIF keys (*Anas platyrhynchos x
    crecca*, etc.), with the hybrid's name and its thin presence (mallard: 37 records). The real
    species came in again as gbif rows, so the almanac had two of each.
  - Migration 0028 makes three changes:
    1. It re-attaches the curated rows to the real species and merges the duplicates into them.
       Presence and recordings move over. Users' collections merge with the earliest date per
       tier; notification history moves too.
    2. It takes hybrids, *Alces americanus* and five clear synonyms (*Lactuca alpina*,
       *Gnaphalium norvegicum* and *G. sylvaticum*, *Hieracium vulgatum*, *Helictotrichon
       pratense*, *Ruppia spiralis*) out of the catalogue.
    3. It leaves each shared photo file with one species: a curated one first, then the one the
       file is named after, then the most widespread. The other 21 species go back to the photo
       job as misses already tried on Wikipedia, so iNaturalist is asked next.
  - The rule lives in the loader too: `gbif/noise.py` has `is_hybrid` + `EXCLUDED_TAXA`, each
    with its reason, so the next load keeps it. A test pins the migration's list to the
    loader's. The photo job now refuses a file another species already shows (`fresh_photo`).
    `db/verify.py` adds live checks: no hybrid in the catalogue, no shared photo, and the curated
    birds sit on the real keys. Tests: 9.
  - Not kept: distinct species with one shared photo (e.g. *Acanthis flammea* / *hornemanni*)
    stay as species and just get their own photo.

- **T-255 · Offline (1/3): compact photo thumbnails** — *Claude · S · `DONE` · deps: T-202*
  - Director (2026-11-10): offline play for Full Game owners, "keep sizing at a minimum, very
    compacted photos". Measured on a real photo: 240 px WebP ≈ 5.7 KB, **200 px ≈ 4.5 KB**,
    160 px ≈ 2.9 KB at quality 40. All three were recognisable at card size; 200 px was chosen.
    A county's ~2,800 photos come to ~12 MB, against 150+ MB for the card photos.
  - Migration 0029 adds `species_media.thumb_url` + `thumb_source`. `build_species_thumbs.py`
    (ffmpeg, as for sounds: no image library added) makes `species-media/thumbs/<id>.webp` for
    every photo whose thumbnail is missing or made from an older photo. It runs after the photo
    step of the weekly Species photos workflow. Tests: 4, including a real encode.
- **T-256 · Offline (2/3): download the county pack** — *Claude · M · `DONE` · deps: T-255*
  - `lib/offlinePack.ts` stores the server's own rows (region catalogue, presence, card text,
    thumbnail map), so the offline repository (T-257) reuses the online converters. Kept small:
    - text in the app language, English only where that is missing, and the second language
      if one is chosen;
    - 200 px thumbnails, downloaded 4 at a time; a refresh fetches only photos whose source
      changed.
    - A failed photo is left out, not fatal. Orphaned files are deleted. The pack file is
      written last, through a temporary file, so a failure never replaces a whole pack with
      half of one.
  - `lib/packFiles.ts` holds it in the app's document directory (`expo-file-system`, which is
    already part of Expo, so no new native module). `SupabaseSpeciesGateway` gains
    `fetchFullContent` and `fetchThumbs`.
  - Settings → Offline (`components/OfflineSection.tsx` + `useOfflinePack`):
    - with the Full Game: "⬇️ Spara länet för offline (≈15 MB)", progress (text, then photos
      n of N), "Sparat <datum> · N arter · X MB", **Uppdatera nu** and **Ta bort från
      telefonen**;
    - without it: the row is disabled with "Ingår i Hela spelet" (as T-250).
    - It refreshes itself when online, once a week, or after a change of county or language. That
      is at most one automatic try per session, so a failure never loops. Deleting the account
      removes the pack. Tests: 18.
- **T-257 · Offline (3/3): play from the pack** — *Claude · M · `DONE` (with T-256: reaches phones with the next build) · deps: T-256*
  - `lib/offlineRepository.ts`: `PackSpeciesRepository` serves the saved county from the pack's
    rows through the online converters: the catalogue, presence (This Week), card text (app
    language → English; the second language exactly) and lists. Photos point at the saved
    thumbnails; a species without one shows its glyph. Text lookups are indexed, because lists
    describe thousands of species.
  - `composeRepository`: offline it uses pack → bundled, and the server is not tried. Online it
    uses server → pack → bundled, so a server outage also falls back to the saved county. Only
    with the Full Game. The repository is a new object when the mode changes, so every screen
    reloads from the right source. Another county offline falls back to the bundled set.
  - The offline screen (T-252) is skipped for a Full Game owner with a pack. They get a banner,
    "📡 Offline · spelar från ditt sparade län (<datum>)". Collecting already worked offline
    (outbox), and so did catch spots (cache), the quiz and badges. `photoFor` prefers a photo
    saved on the phone over a curated species' remote one. Tests: 9.

- **T-258 · Species names from Wikidata where GBIF has none** — *Claude · S · `DONE` · deps: T-188*
  - Director (2026-11-11): with Romanian as the second language the card text is translated, but
    the title stays Swedish only ("Öring", not "Öring / Păstrăv"). Cause: names come only from
    GBIF, which has Romanian for 793 of 7,974 catalogue species (Arabic 1,026, Somali 59). Names
    are deliberately never machine-translated; a translated name is usually an invented one.
  - `build_wikidata_names.py` picks, per species and app language, in order of trust: Wikidata's
    stated common name (P1843), then the title of that language's Wikipedia article, then the
    label. A candidate that is just the binomial is dropped, and "(…)" is stripped (the
    `vernacular/sources` rules). Kurmanji is read from `ku`. The query takes one request per 150
    species, all languages at once: about 3 minutes for the catalogue.
  - Measured on the whole catalogue (2026-11-11): Wikidata names **93 of the 100**
    most-recorded species in Romanian, 272 of the top 500. That is +194 Romanian names in all,
    +976 Arabic, +1,329 Persian, +723 Polish, +632 Ukrainian. Most remaining gaps are moths,
    beetles and microspecies with no name in that language anywhere.
  - Two ways in, and neither overwrites a name already there:
    - `--load` (the monthly Species names workflow) fills empty `species_content.common_name`
      slots directly;
    - the data pipeline merges the names into `vernacular.json` before the content build, and
      a Wikidata outage never fails the run.
  - Tests: 6.

- **T-259 · Facts lost by the extract batch: fix and backfill** — *Claude · S · `DONE` (backfill running via the Backfill facts workflow) · deps: T-182*
  - Director (2026-11-13): cards with no fact. The real cause was not the missing articles.
    Wikipedia returns **at most 20 intro extracts per request** (`exlimit` max 20 with
    `exintro`), and T-182 batched 50 titles without following `excontinue`. So up to 30 of
    every 50 species lost their fact, in every language: before the fix, 4,541 of 7,974
    catalogue species had no English fact. Even the magpie, the house sparrow and the nuthatch
    had none in Swedish or English. Confirmed live: 30 asked, 20 returned, `excontinue: 20`.
  - `media/wikimedia.py`: batches of 20, and any continuation is followed. Test: a fake API with
    the real 20-per-response limit.
  - `backfill_facts.py` + the Backfill facts workflow ask Wikipedia again only for empty fact
    slots, Swedish and English first, most-recorded species first. They write only empty slots,
    and a rerun resumes. Tests: 5.
- **T-260 · Species filed under another name: photo, fact and names via synonyms** — *Claude · M · `DONE` (runs in the monthly Species names workflow) · deps: T-259*
  - *Thysselinum palustre* (GBIF's name) is *Peucedanum palustre* on Wikipedia, Wikidata and
    iNaturalist ("kärrsilja"), so its card has no photo, fact or Swedish name. Fix: for species
    still missing these after T-259, take GBIF's synonyms, and use a synonym's Wikidata item that
    has Wikipedia articles for the photo, the fact per language, and the names.
  - ✅ Measured: 244 catalogue species have no Wikipedia article in any language under their GBIF
    name. That is 3%: most missing facts were T-259's batch bug, not names. For each, a
    better-known name is found two ways:
    - **Wikidata's synonym link** (P1420): the goshawk *Accipiter gentilis* → *Astur gentilis*
      (104 articles), and the lesser spotted eagle → *Clanga pomarina*.
    - **GBIF's synonyms**, keeping the one with the most articles: *Thysselinum palustre* →
      *Peucedanum palustre* (22).
    - Rejected: Wikidata's GBIF-ID property. The old goshawk item still holds the GBIF number,
      with zero articles.
  - `resolve_synonyms.py` fills, through that name and in empty slots only:
    - facts in every language;
    - names (the T-258 rules);
    - the photo: Wikipedia, then iNaturalist, never a file already in use. Each source keeps its
      own licence handling: iNaturalist's codes are already in the app's form, which the
      Wikimedia converter would have rejected.
  - The content loader now coalesces `common_name` as it already did `fact`, so a rebuild keeps
    filled names. Tests: 6.

- **T-261 · County numbers (1/3): sightings per month, per county** — *Claude · S · `DONE` (data with the next presence load) · deps: T-134*
  - Director (2026-11-13), option 1: replace the generic "Aktiv i din region året runt" with real
    county numbers on each card, from free data only. GBIF's facets already arrive per (county,
    month, species); `gbif/aggregate.py` kept only which months and a total.
  - It now keeps `monthCounts` (12 ints, January first) through the presence files and the
    loader into `species_presence.month_counts`. Migration 0030 adds the column (12 or null) and
    returns it from `region_catalogue`. A presence file from before keeps the loaded counts
    (coalesce).
  - App: `catalogueRowToSpecies` puts `county: { occurrences, monthCounts }` on each catalogue
    species; a malformed list counts as none. The offline pack (T-256) carries it too, since it
    stores catalogue rows. Tests: 6.
- **T-262 · County numbers (2/3): the "I <län>" section on the card** — *Claude · M · `DONE` · deps: T-261*
  - `lib/countyStats.ts`, pure and derived only from the county's records (T-261):
    - **Season:** the months outside the longest run of empty months, which may wrap the year
      for winter visitors. A month counts from 5% of the busiest, so a stray record does not
      stretch the season, and 11+ months is "all year".
    - **Peak:** the busiest month, grown towards its busier neighbour while that neighbour has
      ≥70% of the peak, at most 3 months.
    - Birds only: a summer visitor (season within March–October) or a winter visitor
      (December–February, never June–July). Below 20 records, no season is shown.
    - **Standing among its own group in the county:** "Nr 4 av 240 fåglar" for the top 30,
      "Ovanlig här: bara N fynd" for the bottom 30%, otherwise "N fynd".
  - `components/CountySection.tsx` replaces the card's generic "Denna vecka" line wherever the
    county is known. It shows a 12-bar month chart (this month highlighted), the season
    sentence, the visitor line, "Nu är dess bästa tid här" when this month is in the peak, and
    the standing. A footnote states the source: records show where people looked, not where
    every animal is (invariant #1). Words are "ses" and "fynd", never "lever" or "blommar".
  - App: the card's species is looked up in the county catalogue the almanac already holds, so a
    card opened from This Week gets its numbers too. In Swedish and English. Tests: 17.
- **T-263 · County numbers (3/3): threatened status from Wikidata** — *Claude · S · `DONE` (filled by the monthly Species names workflow) · deps: T-262*
  - Wikidata (CC0) holds the IUCN Red List category (P141) for 1,357 catalogue species
    (2026-11-13): 1,208 least concern, 65 near threatened, 45 vulnerable, 5 critically
    endangered. Examples: the European eel (CR), the puffin, the cod and the long-tailed duck (VU).
  - Only near threatened and worse is stored (`species.iucn_status`, migration 0031, returned by
    `region_catalogue`). Each run resets the rest, so an improved status loses its badge. Where
    Wikidata lists two categories, the more threatened wins. `build_iucn_status.py` runs in the
    Species names workflow.
  - The card shows "⚠️ Sårbar i världen · IUCN:s rödlista" under the Latin name. It is labelled
    worldwide: IUCN assesses the global population, and the Swedish Red List is a different
    (and not CC0) source. Tests: 6.

- **T-264 · Synonym lookup also for species with only a stub article** — *Claude · S · `DONE` (applied by the next Species names run) · deps: T-260*
  - Kärrsilja still had no photo and no Swedish name after T-260. Its own Wikidata item
    (*Thysselinum palustre*, Q50876385) has one Wikipedia article, so it did not count as an
    orphan and was skipped. The well-known item, *Peucedanum palustre*, has 22.
  - Fix: a species is also looked up when its own name has at most 3 articles (`THIN_LINKS`) and
    its card still lacks a photo or a Swedish name. For these, a synonym is taken only when it has
    more articles than the species' own name. Only empty slots are filled, as before. Tests: 2.

- **T-158 · Shared conformance suite for translated locales** — *Claude · S · `DONE` · deps: T-154*
  - ✅ `lib/species/contentLocales.test.ts` runs one contract over **every** locale registered in
    `CONTENT_BY_LOCALE`, replacing the per-language test file each T-154 language would otherwise
    need. A new language now needs only its content, its names and its registrations — and cannot
    skip the checks by forgetting to write a test.
  - ✅ Checks per locale: full species parity + no orphans, all four fields non-empty, **content
    differs from the English base** (catches an entry copied in to fill a slot — works for every
    script, unlike a character-range check), expected script where non-Latin, its own honesty
    phrases declared (T-153), honesty clean, names complete, and status `machine` + offerable.

- **T-155 · (optional, non-blocking) Native review pass for dual-display languages** — *Director · L (ongoing) · `WONTFIX for v1` (T-177) · deps: T-154*
  - Downgraded from a blocker to a future quality upgrade per T-152's resolution — dual display
    ships on `machine` status. If/when native review happens for a language (e.g. to eventually
    retire its "machine-translated" tag), prioritize by actual Sweden immigrant-population share
    (Director to confirm order against real data; the T-156 list is a first-pass estimate).
- **T-156 · `ContentLocale`: widen the dual-display roster beyond the 24 EU languages** — *Claude · M · `DONE` · deps: T-124*
  - ✅ `lib/i18n/contentLocale.ts` (15 tests): `ImmigrantLocale` (16 languages, ordered by rough
    immigrant-population share = the T-154 translation priority), `ContentLocale = Locale |
    ImmigrantLocale`, `CONTENT_LOCALES`, `isImmigrantLocale`. `LOCALE_ENDONYMS` gives every locale
    its **own-script name** (العربية, ትግርኛ, Soomaali) — a mother-tongue picker must show endonyms,
    and they're a data table rather than `Catalog` keys precisely because an endonym is identical in
    every UI language. `contentLocaleStatus` reads EU status from the existing `coverage.ts` matrix
    and immigrant status from a new one (all `missing` until T-154 seeds them).
  - ✅ **T-152's policy encoded in one place**: `isOfferableForDualDisplay` (status ≠ `missing` —
    `machine` is enough), `dualDisplayLocales()`, `needsMachineTranslationNotice` (status =
    `machine`). Tested explicitly against the stricter `isLiveForUsers` bar so the two policies
    can't silently converge.
  - ✅ `species/localized.ts` `contentFor`/`commonNameFor` now accept a `ContentLocale`; unseeded
    locales miss the lookup and fall back to English exactly as before. `Locale` (UI chrome) is
    deliberately **unchanged** — see the rationale in the module header.
  - Architecture decision: introduce a **separate `ContentLocale` type** (EU `Locale` ∪ the
    priority immigrant languages — ar, so, fa, ps, ckb, kmr, tr, ti, bs, sr, sq, ru, uk, th, vi,
    am) used only by species-content lookup (`species_content`) and this feature's coverage
    tracking — rather than widening the app-wide `Locale`/UI-`Catalog` type, which would
    compile-force UI-chrome translations for ~15 more languages that aren't in scope (this feature
    is content-only, per the brief). Extend `lib/i18n/coverage.ts`'s status tracking (or a sibling
    module) to the new locales, all starting `missing`. Record the rationale (content-only scope,
    not full UI localization) in [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md). Tests: the
    new locales are distinct from `Locale`, and `species_content` lookups accept a `ContentLocale`.
- **T-157 · RTL-safe rendering for the secondary language slot** — *Claude · M · `DONE` · deps: T-156*
  - ✅ `lib/i18n/bidi.ts` (12 tests): `RTL_CONTENT_LOCALES` (ar, fa, ps, ckb), `isRtlLocale`,
    `writingDirectionFor`, `textAlignFor`, and `isolate`/`stripIsolates` using Unicode FSI/PDI
    (UAX #9). **Script decides direction, not language family** — Sorani (ckb, Arabic script) is
    RTL while Kurmanji (kmr, Latin script) is LTR; Tigrinya/Amharic (Ge'ez) and Thai are non-Latin
    but LTR. Both are pinned by tests.
  - ✅ **Why the "/" join can't be a plain template literal:** the delimiter and spaces are
    directionally *neutral*, so next to an RTL run the bidi algorithm absorbs them into it and the
    "/" visually jumps to the wrong side. Isolating each half keeps it anchored between them.
    Tested with real Arabic/Persian strings — a Latin placeholder would pass while the device broke.
  - ⚠️ Scope is **mixed-direction-within-a-screen**, not app RTL mirroring (layout/nav stay LTR).
  - ✅ **Verified on a real render** (web build driven headlessly), which caught a bug the unit
    tests could not: React Native Web emits `dir="auto"` on `Text`, and Chromium resolves that from
    the first strong character **without** skipping isolate contents — unlike UAX #9's own P2 rule.
    A line starting with an RTL endonym therefore flipped entirely, displaying
    "Machine-translated · العربية" instead of "العربية · Machine-translated". **Isolates alone do
    not fix this**; mixed-direction chrome lines need an explicit `writingDirection`. Applied to the
    card title and the MT notice, with a regression test asserting the style. Lesson recorded: bidi
    correctness cannot be fully unit-tested — it needs looking at pixels.
  - Several T-156 languages are RTL scripts (Arabic, Persian/Dari, Pashto, Sorani Kurdish) —
    the "all 24 EU languages are LTR" assumption in INTERNATIONALIZATION.md doesn't extend to this
    feature. Scope: per-language RTL flag on `ContentLocale`; the secondary paragraph in
    `formatDualBody`'s consumer gets its own `writingDirection`/text-align without mirroring the
    rest of the (LTR) card layout — this is *mixed-direction-within-a-screen*, not full app RTL
    support (out of scope). The title's "/" join (T-149) must stay legible with an RTL secondary
    half — verify with Unicode bidi control characters if plain concatenation misorders the glyphs
    (test with a real Arabic/Persian string, not a placeholder). Tests: RTL flag lookup per locale;
    bidi-safe title join with an RTL secondary string.

---
---

# E14 — Species Photos & Media
**Phase:** P1→P2 · **Goal:** every species card has a real hero photo, license-clear with
attribution. Photos are language-independent (one set serves all locales). Licensing:
[DATA-SOURCING-LICENSING.md](DATA-SOURCING-LICENSING.md) §5.

- **T-118 · Media schema + attribution model** — *Claude · S · `DONE` · deps: T-019 · [TSD §3](TSD.md), [DATA-SOURCING §5](DATA-SOURCING-LICENSING.md)*
  - ✅ `lib/species/media.ts`: `SpeciesMedia` type; `isCommercialUseAllowed`/`assertAllowedLicense`
    (only CC0/CC-BY/CC-BY-SA — NC/ND rejected), `attributionFor`, `primaryPhoto`; empty
    `KRONOBERG_MEDIA` manifest (emoji fallback until T-119); 7 tests.
- **T-119 · Source Wikimedia Commons photos (Kronoberg set)** — *Claude + Director · L · `DONE` (54/54 uploaded 2026-10-28) · deps: T-118 · [DATA-SOURCING §5](DATA-SOURCING-LICENSING.md)*
  - ✅ Sourcing: `pipeline/build_kronoberg_media.py` reads the curated 54 from `kronoberg.ts`, queries
    Wikipedia + Commons (reusing the tested `media/wikimedia.py`/`licenses.py`), and writes
    `pipeline/data/media_kronoberg.json` — **54/54 (100%) with a commercial-safe photo**
    (40 CC-BY-SA, 9 CC-BY, 5 CC0), author + license + source page captured per photo.
  - ✅ Manifest: `scripts/gen-kronoberg-media.ts` → `lib/species/media.kronoberg.ts` (typed
    `KRONOBERG_MEDIA`) with the **deterministic Supabase Storage public URLs**
    (`species-media/<id>.<ext>`). `media.test.ts` guards licenses, full attribution, species mapping,
    and 100% coverage. **Chosen approach: re-host, not hotlink** — Wikimedia discourages app-scale
    hotlinking; re-hosting gives reliability/perf/privacy and snapshots attribution.
  - ⏳ **Director:** run `pipeline/media/supabase_upload.py` with `SUPABASE_URL` + a **secret key**
    key to create the public `species-media` bucket and upload the 54 originals (unmodified;
    resize on delivery). Until then the app shows the emoji fallback for spotted species (no breakage).
    Spot-check licensing. National-scale sourcing (the ~12k set) reuses the same pipeline (E3, gated
    by content T-135 + curation T-136).
  - ✅ **Done (verified 2026-10-28):** the data pipeline's Storage step now runs the upload with the
    repo secret, so no one runs it by hand. Run 40730729091 uploaded **54/54** curated photos to
    `species-media` (before the T-210 pacing and retry, 4 had been lost to 429s). The cards show
    them. The national-scale sourcing this task anticipated is T-202, done: 4,797 photos.
- **T-126 · Species card renders photos** — *Claude · M · `DONE` · deps: T-118, T-119, T-059 · [USER-FLOWS §3,§4](USER-FLOWS.md)*
  - ✅ `components/SpeciesHero.tsx` renders the real photo on the species card **once spotted**
    (keeps the pre-spot silhouette so discovery still means something), with a graceful
    category-glyph fallback if there's no photo or the image fails to load (e.g. before the Storage
    upload), and shows per-photo attribution (author + license) — required for CC-BY/CC-BY-SA.
  - ⏳ Almanac grid thumbnails intentionally **kept as silhouettes/emoji** for now (the silhouette
    reveal mechanic + not fetching 54 grid images); revisit whether spotted cells show photos.
  - ✅ **Revisited (2026-10-29): spotted cells show their photo; undiscovered cells keep the
    silhouette.** Both reasons for deferring have gone:
    - The reveal still happens at the moment of spotting.
    - Photos arrive with the `region_catalogue` read (T-215), so the grid makes no extra requests,
      only image loads, which `FlatList` virtualizes.
    - A failed load falls back to the glyph, and so does a species without a photo.
    - The credit is not on the 56 px thumbnail. The card one tap away carries author + licence in
      full. The CC licences allow attribution "in any reasonable manner based on the medium", and a
      thumbnail cannot carry a readable credit.
    - 4 tests in `AlmanacScreen.test.tsx`.

> **T-021 (prototype imagery)** is superseded/absorbed by E14: the prototype uses the media
> schema (T-118) with emoji fallback, and real photos come from T-119.

## Cross-cutting acceptance rules (apply to every UI/content task)
These are global invariants from the design docs; a task that violates one is not `DONE`:

1. **Honest copy** — "active in your region this season," never "here right now"
   ([GDD §3](GDD.md)).
2. **Mission never gated** — Tier-1 fact + all give/protect content free for every species,
   forever ([ECONOMY](ECONOMY.md)).
3. **No ads anywhere** — no ad SDK ships ([ECONOMY](ECONOMY.md), [PRIVACY §4](PRIVACY-COMPLIANCE.md)).
4. **No upsell on delight moments** — collect, catch-success, and help moments stay clean
   ([USER-FLOWS](USER-FLOWS.md)).
5. **Safety first** — catch spots on public/accessible land only; hazards hard-excluded
   ([TSD §5](TSD.md)).
6. **Consent & deletion first-class** — reachable from Settings at all times
   ([PRIVACY](PRIVACY-COMPLIANCE.md)).
7. **No hardcoded user-facing copy** — all strings go through i18n; species names/content are
   per-locale with English fallback ([INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)).
8. **Photos are license-clear + attributed** — CC0/CC-BY/CC-BY-SA, unmodified, credited
   ([DATA-SOURCING §5](DATA-SOURCING-LICENSING.md)).

## Open review items folded in as tasks
From the entrepreneur review, tracked so they aren't lost: written go/kill criteria (**T-036**),
spring-window qualitative testing (**T-039**), catch-spot density audit (**T-050**),
notification-independent pull surface (**T-078**), unopened-region waitlist (**T-107**).

## Repository & product review (2026-11)
A review of the app, database, Edge Functions, pipeline, workflows and docs, with bugs,
improvements and feature ideas: **[REVIEW-2026-11.md](REVIEW-2026-11.md)**. The tasks below are the
confirmed defects that block a tester build or the public launch. Every other item in the review
(each bug whose Task column is a dash, and every `I-nn`, `F-nn` and `P-nn`) stays in that
document until it is started, when it takes the next free `T-###`.

- **T-265 · Full repository and product review** — *Claude · M · `DONE` (2026-11-15, revision 2 2026-11-16) · deps: —*
  - ✅ [REVIEW-2026-11.md](REVIEW-2026-11.md): 69 bugs (5 critical, 20 high, 23 medium, 21 low;
    12 to fix before testers), 35 improvements, 27 features, 9 product observations and an order
    of work. No code changed.
  - Revision 2 (Director: "leave nothing to personal interpretation"): every bug has a fixed
    record (where, now, should, see it, affected, change, done when); 11 findings added
    (B-59 to B-69); B-26 and B-35 corrected; an exact statement of which files were read in full,
    in part, or not at all; every `file:line` citation and every quotation checked against the
    files.
  - Evidence: `npm run verify` green (148 suites, 1,746 tests), pipeline 445 tests green; B-01
    reproduced by running the repository's migrations in an in-memory Postgres; B-02/B-03 checked
    against RevenueCat's webhook field reference; B-04 measured on `pipeline/data/presence_*.json`.
  - Not covered: anything needing a phone, the live database, RevenueCat, Play Console or PostHog.
- **T-266 · Free catches are counted twice by the database** — *Claude · S · `DONE` (migration 0032 applied by the DB migrate workflow) · deps: T-200 · review B-01*
  - A PostgREST upsert fires the `BEFORE INSERT` trigger even when the row exists, so
    spot-then-catch costs 2 of 3, a help pledge or re-tap on a caught species costs 1, and the
    next catch is refused after the app has shown success.
  - The trigger counts a catch exactly once for: insert, upsert of a new row, upsert of a spotted
    row, upsert of an unchanged caught row (0), re-catch in the same season (0).
  - `verify.py` gains upsert-shaped checks, and the rule runs in CI against a real Postgres.
  - The app skips writes that change nothing and un-catches only when a *catch* was refused.
  - Current-season counters are reset once the fix is live.
  - ✅ Migration `20261116000001_free_catch_count_once.sql`: the INSERT firing returns early for a
    row that already exists (checked after the profile lock, so two racing upserts of one new
    species count once), and this season's counters are recomputed from this season's caught rows.
  - ✅ `pipeline/tests/pg_harness.py` + `test_free_catch_pg.py` run the app's exact upsert against
    the repository's migrations in a real Postgres (6 tests; CI now starts a Postgres 16 service and
    sets `NEARBY_PG_TEST_URL`; without it they skip locally). Reproduced first: spot-then-catch
    gave 2.
  - ✅ `verify.py` writes with the upsert and reads the counter after spotting, the first catch,
    a re-send and a pledge (`used=0/1/1/1`), then refuses the 4th species.
  - ✅ `OfflineCollectionStore` sends no write that leaves the record unchanged, and un-catches
    only when the refused write was a catch (2 tests).
- **T-267 · RevenueCat webhook: TRANSFER and products without an entitlement** — *Claude · S · `DONE` (migration 0033; the sandbox fixtures moved to T-278) · deps: T-217 · review B-02, B-03*
  - A TRANSFER event (no `entitlement_ids`, no `product_id`) moves every active entitlement from
    the old accounts to the new one, and household members follow.
  - A purchase with `entitlement_ids` null or absent is granted from its product id, so county
    packs and All of Sweden unlock.
  - Tests use payloads captured from the RevenueCat sandbox (Director: one purchase, one refund,
    one restore), kept as fixtures.
  - ✅ `planEntitlementChanges` handles TRANSFER before any entitlement check and returns a
    `transfer` plan (from/to Supabase ids only); `entitlement_ids` null or absent is an empty list,
    so the product id decides; a non-list value is still ignored as malformed (3 tests).
  - ✅ Migration `20261116000002_transfer_entitlements.sql`: `transfer_entitlements(from, to, at,
    event)`, service role only. Every active store entitlement of the old accounts is revoked
    there and granted to the new one through `set_entitlement`; a reviewer-code grant stays; a
    Family owner's household moves with them; nothing is revoked when no destination account
    exists. Tested against a real Postgres (`test_transfer_pg.py`, 6 tests) and by a `verify.py`
    check (full_game + region_SWE_9_1 move from A to B, `profiles.full_game` follows).
  - ✅ The Edge Function calls it for a transfer plan. The captured sandbox payloads are T-278.
- **T-278 · RevenueCat sandbox payloads as test fixtures** — *Director + Claude · XS · `BLOCKED` (needs the Play products, after the closed test) · deps: T-267 · review I-13*
  - Director: one test purchase of the Full Game, one of a county pack, one refund and one restore
    into a new account (PAYMENTS-SETUP Part I), and the request body of each webhook event.
  - Claude: the bodies become fixtures under `lib/__fixtures__/revenuecat/`, and
    `revenuecatEvents.test.ts` plans each one (a county pack with its real `entitlement_ids`,
    a TRANSFER with its real fields).
- **T-268 · "Active this season" from monthly counts** — *Claude · M · `DONE` (reloaded 2026-11-16) · deps: T-261 · review B-04, B-26, B-65*
  - A month is active for a species in a county only from a share of its busiest month and a
    minimum count (the rule `lib/countyStats.ts` already uses), not from a single record.
  - This Week ranks by this month's records; the notification sender and the Almanac's month and
    season filters use the same months.
  - A data test fails if a listed summer migrant is active in January in any county.
  - ✅ B-65: `build_presence.facet_all` pages each county-month facet (`facetOffset`) until a page
    is not full (GBIF holds 3,000+ insect species for Kronoberg in July); a facet still full after
    20 pages fails the taxon.
  - ✅ B-04: `gbif/aggregate.active_months` (≥ 3 records and ≥ 5% of the busiest month);
    `recordedMonths` keeps every month with a record for the T-136 noise filter, so the catalogue
    is not shrunk by the new rule; merged genera decide on summed counts. The run fails if any of
    10 summer migrants is active in December–February and logs the share of big rows active all
    year. `rebuild_when_how.py` rewrites the template season sentence in every locale from the
    reloaded months (new data-pipeline step); hand-written sentences are left alone.
  - ✅ This Week orders by this month's records, and the sender weights by them
    (`recordsInMonth`; `month_counts` now read by the app and the Edge Function).
  - ✅ B-26: `lib/catchSeason.ts` wires T-079's gate. Out of season the card shows "Usually seen
    here again from {month}." instead of the catch button, and `attemptCatch` refuses. A species
    with no active month is not gated (no month to name).
  - ✅ `verify.py`: "no summer migrant is active in winter" (live).
  - ✅ Reloaded (data pipeline run 14, 2026-11-16): no capped facet; big bird rows active all year
    fell from 2,970 of 4,558 to 1,499 of 4,570, insects 77 → 15, molluscs 36 → 0. Kronoberg swift
    `[5, 6, 7, 8]`, cuckoo `[5, 6, 7]`; no summer migrant active in winter in any county (live).
    286,178 season sentences rewritten. Amphibians failed (GBIF now answers "multiple equal
    matches for Amphibia"); fixed with `rank: CLASS` and rebuilt.
  - ✅ The regenerated presence files are committed; `test_presence_data.py` checks them (no
    capped facet, monthly counts on every record, active months = the threshold, no migrant in
    winter).
  - Paging recovered species the cap had dropped: the catalogue is now **10,078** species (99.75%
    of observations), up from 8,064, mostly insects and plants. Their content is T-279.
- **T-280 · The export holds everything; deletion reaches the processors** — *Claude · S · `DONE` (Director: RevenueCat secret key, LAUNCH-CHECKLIST Step 9c; republish the privacy page) · deps: T-092, T-093 · review B-18, B-52, I-20*
  - ✅ Migration `20261118000003_my_data_export.sql`: `my_data_export()` returns, for the
    signed-in user only, the account counters and creation date, the notification history, the
    push devices (token by its last 6 characters) and reviewer-code redemptions (tested in a real
    Postgres, including that another user's notifications stay out).
  - ✅ Export format `nearby.export.v3` adds those sections and the phone's own: quiz attempts,
    recognised species, travel log, language choices, age path; a server section that could not
    be read is listed under `unavailable` ('server'). The export screen has "Share or save as a
    file" (I-20). The privacy policy lists the contents.
  - ✅ B-52: `delete-account` deletes the RevenueCat customer when the account never bought
    anything (`revenueCatErasure`, needs `REVENUECAT_SECRET_KEY`); the policy says so, and that
    analytics ids are not linked to accounts, are reset on deletion and expire in 365 days.
- **T-281 · Under-13 users: what the restricted path withholds** — *Director + Claude · S · `DONE` · deps: T-089 · review B-53*
  - Today the age gate only withholds analytics; an under-13 user can still turn on notifications
    (a device token is stored), link an email and buy. GDPR Art. 8 needs parental consent for
    consent-based processing of a child's data.
  - Director + legal reviewer decide, for each of push registration, email linking and purchases:
    withheld, or allowed behind a parental gate; recorded in PRIVACY-COMPLIANCE.md. Claude then
    implements it in `applyConsentChange`, Settings and the Store, with a test per item.
  - Recommendation: withhold all three on the restricted path until a parental gate exists; the
    pull surface, collection and mission content stay fully usable.
  - ✅ Director, 2026-11-21: take the recommendation; a parental gate is v2 if needed. Recorded in
    PRIVACY-COMPLIANCE.md §3 and the privacy policy (a 🆕 paragraph, for the reviewer pass).
  - ✅ Push: `RESTRICTED_KINDS` (lib/consent.ts) adds notifications to analytics, so
    `applyConsentChange` refuses both; `restrictConsent` switches them off for an account
    restricted before this, once consent and onboarding are loaded (which unregisters the device).
    Onboarding skips the notification ask, and Settings never asks the OS.
  - ✅ Email: Settings shows neither "Link an email" nor "I already have an account". (The welcome
    screen's sign-in comes before the age question, for people who already have an account.)
  - ✅ Purchases: no Store row in Settings; the out-of-free-catches and refused-catch sheets say
    "Buying is turned off for accounts under 13" instead of opening the Store; Counties gets
    `WITHHELD_PURCHASES` (unavailable, so no prices or buy buttons; its calls refuse). Family join
    stays open.
  - ✅ One Settings note replaces the analytics one: `consent.restricted` (en, sv).
  - ✅ Tests: consent 4, purchases 1, onboarding 1, Settings 2, sheet 1, app 2 (Settings on the
    restricted path; notifications switched off at the next start).

- **T-282 · The sender sends once, reads every row; sandbox purchases are a setting** — *Claude · S · `DONE` (Director: LAUNCH-CHECKLIST Step 12.4 at launch) · deps: T-064, T-217 · review B-22, B-23, B-54*
  - ✅ B-22: `sendLogged` (lib/pushDispatch.ts) writes the `notification_log` row before sending;
    a failed insert stops the run (500) with nothing sent, and the row is removed only when no
    device took the message. `health.py` fails when a user got two notifications on one
    Stockholm day. Tests: 3 + 1.
  - ✅ B-23: every paged read in `send-notifications` is ordered on a unique key (`readIn` takes
    the key columns); `__tests__/senderOrder.test.js` fails on an unordered one.
  - ✅ B-54: sandbox events count unless `REVENUECAT_ACCEPT_SANDBOX` is `false` (set at launch).

- **T-283 · The card says where its text stands** — *Claude · S · `DONE` (Director may choose review over labelling, below) · deps: T-059, T-152 · review B-28, B-30, B-64*
  - ✅ B-28: `SpeciesCard` `contentState` (`loading` spinner, `error` with "Try again", `missing`
    message, `ready`); the App derives it from the content read and retries on demand.
  - ✅ B-30: the five pills are labelled "Your progress with this species"; no "Play to unlock"
    (depth tiers 2–5 have no content, T-053). ECONOMY.md lists only what the Full Game gives today.
  - ✅ B-64, option (b): a card whose main language has status `machine` (Swedish today) says
    "Texten är maskinöversatt och inte granskad än". The `ALPHA_LOCALES` comment no longer calls
    Swedish reviewed. Option (a) remains open to the Director: have the most recorded species'
    Swedish text reviewed and mark those `reviewed`. Tests: 7.

- **T-284 · The catch range counts the fix's accuracy** — *Claude · XS · `DONE` (phone check at one real spot: Director, with T-141) · deps: T-068 · review B-25*
  - ✅ The catch screen uses `getCatchFix` (High accuracy, reports its accuracy radius); the home
    county and travel notice keep Balanced. `catchSpotView` treats the user as in range when
    `distance − min(accuracy, 50 m) ≤ 100 m`. Tests: 120 m at 30 m accuracy is in range, 200 m is
    not, a poor fix earns at most 50 m.

- **T-285 · Between payment and unlock; onboarding past a failed prompt** — *Claude · XS · `DONE` · deps: T-085, T-024 · review B-34, B-40*
  - ✅ B-34: after a payment the product shows "Payment received — unlocking…" instead of Buy;
    "Unlocked" once the entitlement arrives; after two minutes "This is taking longer than usual.
    It will unlock by itself; you do not need to buy again." The App re-reads every 5 s for those
    two minutes. Tests: 2.
  - ✅ B-40: a rejected notification permission call counts as "no" and onboarding advances. Test: 1.

- **T-286 · Server limits: real species, bounded rows, a code that changes** — *Claude · S · `DONE` (migration 0037 applied with this push) · deps: T-056, T-102 · review B-48, B-50*
  - ✅ B-48: `collection.species_id` references `species(id)` (on update and delete cascade; no
    orphans live, checked first) and an account holds at most 20,000 rows (`collection_full`).
  - ✅ B-50: `rotate_household_code()` (owner only) and `remove_household_member` rotates it; the
    Family screen has "New code". `verify.py` uses real species ids for its rows and checks an
    unknown species is refused, and that after a removal the old code is refused and the code
    changed. Tests: 3 in a real Postgres, 1 screen.

- **T-287 · Documents that describe the shipped product** — *Claude · S · `DONE` · deps: — · review B-57*
  - ✅ README: Full Game 49 SEK, Family and packs in SEK, 10,078 species / 99.75 %, v1 is Sweden;
    `docs/README.md` scope is Sweden; CLAUDE.md's headline is the current catalogue.
  - ✅ `pipeline/README.md` lists the real workflows; the placeholder `pipeline/run.py` (and its
    smoke test) and the empty `app/` directory are deleted; CONTRIBUTING says there is no router.
  - ✅ `supabase/README.md` names all three Edge Functions and their secrets and points at the
    Database migrate workflow instead of a hand-kept list of 3 migrations.
  - ✅ ECONOMY and the USER-FLOWS Store wireframe promise no depth tiers and quote packs in SEK;
    pipeline docstrings no longer carry the 6,824 / 18-locale counts; the component "not visually
    verified" notes point at T-141.
  - ✅ `__tests__/catalogueDocs.test.js` checks README and CLAUDE.md against
    `pipeline/data/catalogue.json` meta, and each corrected row.

- **T-288 · The content load overwrote sourced facts with a stale committed file** — *Claude · S · `DONE` (repair: Backfill facts rerun after this push) · deps: T-276*
  - Found checking T-276: after the fact-source backfill sourced every Wikipedia fact, 273 rows
    were unsourced again. The T-279 content run loaded every `data/content_*.json` on disk, which
    included `content_mammal.json`, committed in August as a validation file and predating
    `factUrl`. Its 147 English mammal facts replaced the sourced ones with no credit (give and
    protect were the same templates; the season sentence was rewritten by the next step).
  - ✅ The file is deleted and `pipeline/data/content_*.json` is git-ignored; a test fails if one
    is tracked. `build_content_rows` refuses a fact without its `factUrl` (CC BY-SA credit), so
    no file of any age can load an uncredited fact. Tests: 4.
  - Repair: rerun Backfill facts (its "Record fact sources" step sources only rows without one).

- **T-289 · CI additions: audit, bundle build, Dependabot, zero lint warnings** — *Claude · S · `DONE` · deps: T-109 · review I-16*
  - ✅ `npm audit fix` resolved 14 of 23 production advisories (the critical `shell-quote`,
    `node-forge`, `zod`, `source-map-js`, `uuid` …); an override pins `brace-expansion@1` to
    1.1.22. The two left at high are `image-size` under Metro: build-time only, on the repo's own
    assets, and npm's only fix is downgrading Expo. They are accepted in `audit-accepted.json`
    with that reason; the rest are moderate.
  - ✅ CI runs `scripts/auditGate.js` (fails on any high or critical advisory not accepted with a
    reason, and names accepts that no longer match) and `expo export --platform android`.
  - ✅ `.github/dependabot.yml`: npm and pip weekly, Actions monthly; Expo SDK packages grouped,
    majors left to a planned upgrade.
  - ✅ Lint runs with `--max-warnings 0`. 33 of the 37 warnings were `jest.mock(() =>
    require(…))`, the documented Jest pattern; test files turn those two rules off with the reason
    in `eslint.config.js`. The other four are fixed. Tests: 9 (`__tests__/ciGate.test.js`).
  - Secret scanning and push protection are repository settings → T-290 (Director).

- **T-290 · Turn on secret scanning and push protection** — *Director · XS · `DONE` · deps: — · review I-16, B-58*
  - GitHub → the repository → Settings → Code security: enable **Secret scanning** and **Push
    protection**. Then confirm here, and Claude records it. (Claude has no tool that changes
    repository settings.)
  - ✅ Director, 2026-11-21: secret scanning and push protection are on.

- **T-291 · CI green again: coverage back above the floors** — *Claude · XS · `DONE` · deps: T-289*
  - CI was red from T-287 to T-289: tests passed, but global coverage had slipped to 89.62 %
    statements / 84.94 % functions against floors of 90 / 85. The local gate ran `npm run
    verify` while CI runs `verify:ci` (with coverage), so the drop went unseen. The local gate now
    runs the same command as CI.
  - ✅ Tests for the code the recent fixes left thin: `catchSpotStore` (the T-275 30-day rule:
    saved time, the pre-T-275 format, corrupt values, failed writes), the Supabase sign-in
    gateway (T-271: no account creation, errors, no user), and the county cache's partial failures
    (a changed version whose download fails serves the saved county; a failed version check is
    retried). Coverage 90.4 % / 86.0 %.

- **T-292 · Text contrast at WCAG AA** — *Claude · S · `DONE` · deps: — · review I-24*
  - Secondary text `#7a8a7c` (27 uses) was 3.4 : 1 on the app background, placeholders `#9fb0a0`
    2.1 : 1, and green text `#3a7d44` 3.8 : 1 on the pale chips; AA needs 4.5 : 1.
  - ✅ `lib/theme.ts` lists every text colour with the surfaces it sits on (light, dark,
    accent); `lib/theme.test.ts` checks every pair at ≥ 4.5 : 1 with the WCAG 2.1 formula.
    Seven greys merge into one muted `#566658`; green text is `#336f3c` / `#296f46` (buttons
    keep `#3a7d44`); amber `#7a5a1f`; warning red `#ab3d2d`. The unearned tier mark, nearly
    invisible at 1.5 : 1, uses the muted colour.
  - ✅ `__tests__/textColours.test.js` fails when a component colours text with anything not in
    the theme, so new screens are covered. Components keep hex literals for now; moving them to
    named imports comes with dark mode (I-26), which needs the second palette anyway.

- **T-293 · "Report a mistake" on every card** — *Claude · S · `DONE` (migration 0038 applied with this push) · deps: T-276 · review I-32*
  - ✅ `content_reports` (migration 0038): a signed-in user inserts a report for themselves
    (species, language, kind: name / photo / text / season / other, comment ≤ 500 characters);
    `user_id` comes from the session and cannot be set; nobody but the service role reads the
    table; at most 20 a day per account (`too_many_reports`); a real species only. Reports leave
    with the account and expire after 365 days (`expire-content-reports` cron, watched by the
    daily health check). Tests: 10 in a real Postgres; `verify.py` checks the insert, the refused
    read and the refused other-account insert live.
  - ✅ The card has a "Report a mistake" link (with a backend) that opens a short sheet:
    choose what is wrong, an optional comment, send; it thanks, says when the daily limit is
    reached, and keeps the form after a failure. en + sv strings. Tests: module 8, sheet 6, card 2.
  - ✅ Reports are personal data: `my_data_export()` and export v3 carry `contentReports`; the
    privacy policy (🆕) lists them, their basis and the 365 days.
  - ✅ `content-reports.yml` lists the week's reports every Monday in its run summary, grouped by
    species; comments are escaped so they cannot break the table or inject HTML. Tests: 5.

- **T-294 · A content QA sample after every pipeline run** — *Claude · S · `DONE` · deps: T-177 · review I-33*
  - ✅ `pipeline/content_sample.py` writes a review sheet: 30 random catalogue species (seeded by
    the run) × sv, en, ar, fa, so, every field the card shows, automatic flags, and empty
    `correct` / `reviewer_note` columns. Flags: a real-time presence phrase (the app's own list in
    `lib/contentHonesty.ts`, parsed, so there is one list), a fact not in the row's script (an
    Arabic row holding English, seen live), no name, a fact without its source, no photo, no
    give/protect; no fact is noted. Tests: 11 (one against the schema in Postgres).
  - ✅ `content-sample.yml` runs it after every successful Data pipeline run, or by hand, and
    uploads the `content-qa-sample` artifact; the counts go in the run summary.
  - The first human review and its error rate → T-295.

- **T-295 · Review the first content sample and record the error rate** — *Director (+ a native reader per language) · S · `TODO` · deps: T-294*
  - Download `content-qa-sample` from the latest Content QA sample run, mark each row `correct`
    Y/N with a note, and send it back. Claude records the error rate per language here and opens
    tasks for any pattern (a wrong name source, a template that reads badly, a bad translation).

- **T-296 · A notification tap opens the card in front** — *Claude · XS · `DONE` · deps: T-031 · review B-24, B-39*
  - ✅ B-24: a tap closes every screen that renders in front of the card (export, Counties,
    Store, Family, Link email, Access code, the quiz, Badges, Impact, Settings, the pledge
    confirmation, the catch-spot screen). It waits, and opens the card when they close, while a
    minigame, the catch tip after it (a delight moment), a sign-in or the delete confirmation
    is on screen.
  - ✅ B-39: the out-of-catches sheet and an open report belong to the previous card and close.
  - Tests: 5 App flows (export, quiz, minigame + tip, delete confirmation, sheet); the sheet
    test fails without the fix.

- **T-297 · Badges count over the home county and are never relocked** — *Claude · S · `DONE` · deps: T-212 · review B-27*
  - ✅ Badges count over the home county's catalogue plus collected extras whichever county is on
    screen; the home list is read (from the county cache) only while another county is viewed
    (`useAlmanacCatalogue(…, enabled)`).
  - ✅ Earned badges are remembered on the phone with the date first earned (`nearby.badges.v1`,
    `rememberEarned` / `withRemembered`), so a catalogue refresh that changes a group's size never
    shows an earned badge locked. Erased with the account, in the export's device section and
    the privacy policy's list (🆕). Tests: badges 3, store 5, screen 1, hook 1.
  - Not covered by an App-level test: viewing another county needs the backend's Counties
    screen, which App tests do not run; the hook and screen tests cover each half.

- **T-298 · The card shows Caught and Helped, and offers no second catch** — *Claude · XS · `DONE` · deps: T-076 · review B-29*
  - ✅ Under the name, each tier reached with its date ("Spotted 3 Jun · Caught 5 Jun",
    `lib/tierMarks.ts`, the reader's date format).
  - ✅ After a pledge, "You pledged this ✓" under the give or protect section pledged, where the
    pledge buttons were.
  - ✅ A species caught in the current season shows "Caught this season ✓" instead of the catch
    button. Tests: helpers 4, card 3; the T-200 restart test now checks both the caught note and
    the allowance on another species.

- **T-299 · Recognised species kept with the account** — *Claude · S · `DONE` (migration 0039 applied with this push) · deps: T-243 · review B-31*
  - ✅ `recognitions` (migration 0039): each user reads and adds only their own rows; a species
    is recognised once (the first date kept); real species only; gone with the account; in
    `my_data_export()` and export v3. A separate table rather than a collection column, so the
    collection's outbox and free-catch path (B-01) stay untouched. Tests: 4 in a real Postgres;
    `verify.py` checks the add and the own-rows read live.
  - ✅ The phone's copy stays (the quiz works offline). Once onboarded, and after a sign-in, the
    app merges the two and uploads what only the phone has (`syncRecognitions`); each new
    recognition is uploaded at once, and a failed upload is retried by the next merge. A sign-in
    starts from the new account's set. Tests: 6.
  - ✅ The quiz stores' `save` and `clear` no longer reject when storage fails. Tests: 2.
  - ✅ Privacy policy (🆕): recognitions are part of the collection and the export.

- **T-300 · Notification consent follows the OS; no needless device deletes** — *Claude · XS · `DONE` · deps: T-201 · review B-33, B-37*
  - ✅ B-33: at launch and on each return to the foreground the app reads the OS notification
    permission (`getNotificationPermission`, no prompt); revoked while consent is on, consent
    turns off, which unregisters the device, so the sender stops sending what cannot be shown
    and the open rate stops counting it. An unreadable permission changes nothing. Tests: hook 4,
    reader 2, App 1.
  - ✅ B-37: the phone remembers whether this install registered a device
    (`nearby.push.registered`); with consent off and no registration, no request is sent. A
    failed delete keeps the flag, so it is retried; unreadable storage counts as registered (an
    extra delete is safe, a missed one is not). Tests: 6.

- **T-301 · Remove the unused H3 cell code** — *Claude · XS · `DONE` · deps: T-091 · review B-46*
  - ✅ No app file imported `lib/cell.ts`; v1 works per county. Deleted `lib/cell.ts`, its test,
    the `h3-js` dependency and the Jest `TextDecoder` workaround that existed only for it
    (`jest.setup.js`; `fcmAuth.test` passes without it). The TSD stack table and notification
    engine now say H3 is adopted but not shipped, and returns with the first cell-level feature;
    the README no longer lists it.

- **T-302 · Purchase re-reads stop when the unlock arrives** — *Claude · XS · `DONE` · deps: T-285 · review B-47*
  - ✅ The re-reads after a payment (every 5 s for 2 minutes, T-285) were `setTimeout`s fired and
    forgotten. `usePurchaseRereads` keeps the handles, cancels them as soon as the entitlements
    change (the unlock arrived) or the app goes away, and a second purchase restarts the schedule
    instead of adding another. `App.tsx` has no `setTimeout` left. Tests: 4.

- **T-303 · Edge Functions deploy only after the checks; least-privilege workflow tokens** — *Claude · XS · `DONE` · deps: T-206 · review B-69*
  - ✅ `deploy-functions.yml` has a `verify` job (`npm run verify:ci`, the CI gate) and the deploy
    `needs: verify`, so a commit that fails lint, types or tests never reaches production. A
    dry run on a branch was not made (pushes go to `main` only); `needs:` is what guarantees it.
  - ✅ The Supabase CLI is pinned to 3.2.0 (was `latest`, which once changed deploy behaviour
    without notice, T-206).
  - ✅ Every workflow declares `permissions: contents: read` at the top; the jobs that read other
    runs' artifacts keep their `actions: read`, and store-screenshots keeps `contents: write`.
    Tests: `__tests__/ciGate.test.js` checks all three for every workflow file.

- **T-304 · Almanac lookups proportional to the list** — *Claude · XS · `DONE` · deps: T-025 · review B-68*
  - ✅ `almanacEntries`, `categoryCounts` and `discoveredCount` look each species' record up in
    an index (`indexRecords`, one pass) instead of scanning the records per species: about 3 ×
    3,700 × N comparisons per render became 3,700 + N. The Almanac screen memoises the index on
    the collection, so typing in the search box no longer rebuilds it. Tests: each function reads
    every record at most once (a counting Proxy), and an index gives the same answers.

- **T-305 · Community totals: signed-in callers, an index range** — *Claude · XS · `DONE` (migration 0040 applied with this push) · deps: T-081 · review B-56*
  - ✅ `community_impact()` needs an account (the app's anonymous session; the source now asks for
    it first); `anon` is refused. Tests: Postgres 1, source 1; `verify.py` checks both live.
  - ✅ The season is a range on `helped_at` (the season's first day to three months later, at
    midnight in Stockholm) over a new partial index, instead of `season_key()` per row. Tests:
    the range counts exactly what `season_key` assigns at three boundaries (including 00:30 on
    1 December in Stockholm), an empty season is a row of zeros, and the plan uses the index.

- **T-306 · Notifications about species with a name and a photo** — *Claude · XS · `DONE` · deps: T-201 · review B-55*
  - ✅ Selection draws only from presentable candidates (a name in the language the notification
    is written in, and a photo) whenever any exist, and from all of them otherwise
    (`selectFromPresence(…, presentable)`, through `decideNotification` and `planSends`). The
    sender builds the two sets once per run, reading only species in season this month and only
    the languages devices use. Tests: selection 3 (never an unnamed or photo-less species while a
    presentable one exists, over five rng draws), planning 1 (asked in the device's language).

- **T-307 · No write lost while the collection loads** — *Claude · XS · `DONE` · deps: T-165 · review B-41*
  - ✅ `hydrate` sets a loading promise that every public method of `OfflineCollectionStore`
    awaits, and the mark methods build their record only after it, on the stored record: a spot
    made while the stored collection is read is applied on top of it (both kept, both written),
    and cannot undo a stored catch of the same species (which the naive fix would have done).
    Writes made before `hydrate` began are merged over the stored copy, with their queued sends
    after the stored ones. Tests: 3.

- **T-308 · One Supabase client; screen gateways created once** — *Claude · XS · `DONE` · deps: T-129 · review B-35, B-36*
  - ✅ B-36: the species factory used three more `createClient`s (each its own auth client, with
    supabase-js warning about a shared storage key); it now uses `getSupabase()`. No species
    grant is anon-only (checked), so reads with the user's session are unaffected.
  - ✅ B-35: the sign-in, Family, Link-email and access-code gateways are module-level singletons,
    no longer created in render, so the Family and Link-email screens stop reloading from the
    server on every App re-render.
  - Tests: `__tests__/supabaseClients.test.js`: `createClient` only in `lib/supabase.ts`, and no
    `gateway={new …}` in App. An App-level count of `mine()` calls would need the backend's
    Family screen, which App tests do not run.

- **T-309 · Plural forms and distances in the reader's language** — *Claude · XS · `DONE` · deps: T-120 · review B-42, B-43 (I-28)*
  - ✅ B-42: `t()` picks a key's `.one` form when the language's plural rule says "one" for
    `{count}` (`Intl.PluralRules`; a count already formatted as text is read back as a number);
    the key itself is the other form. All 13 `{count}` strings have `.one` in English and
    Swedish ("1 free catch left", "1 gratis fångst kvar", "1 art sedd"). Tests: 3, including one
    that requires both forms for every `{count}` key.
  - ✅ B-43: `formatDistance(m, locale)` uses the language's decimal mark ("1,3 km" in Swedish).
    Test: 1.

- **T-310 · The app's season on the server's clock** — *Claude · XS · `DONE` · deps: T-110 · review B-66*
  - ✅ `seasonKeyOf` reads the year and month in `Europe/Stockholm` (`Intl.DateTimeFormat`), the
    zone `public.season_key` uses, so a phone on another time zone no longer disagrees with the
    server about free catches or this season's pledges around a boundary. Tests: 3 boundaries
    (1 December at 00:30 and 23:30 the day before; 1 June in summer time), red before the change,
    and green under `TZ=America/New_York` too.

- **T-311 · "Try again" after a missed catch** — *Claude · XS · `DONE` · deps: T-069 · review B-45 (I-29, first half)*
  - ✅ After a miss the result screen offers "Try again" (a fresh round of the same game, straight
    in, no "Tap to start", no catch-spot screen or new location fix) and "Back to the card"; a
    win still offers only "Continue". A miss costs nothing, so the replay is free. en + sv.
    Tests: 3. The species-specific half of I-29 is B-61.

- **T-312 · The interface language is always one the app has** — *Claude · XS · `DONE` · deps: T-123 · review B-44*
  - ✅ `resolveLocale` returns Swedish for a Swedish phone and English for every other language
    (it accepted any of the 24 EU codes, so a German phone got English menus, German species
    text and no ticked row in the language picker). The language decides, not the region: a phone
    in Arabic or German is likelier to be read by someone who reads English than Swedish. Offering
    the phone's language as the second language is F-05. Tests: 2 new (every tag lands on a
    picker row), 1 old expectation (`de` → `de`) replaced.

- **T-313 · Text the user sees goes through the catalogue** — *Claude · XS · `DONE` · deps: T-120 · review B-63*
  - ✅ The photo credit ("Foto: … · från Wikimedia Commons"), the missing-author word
    ("Okänd"), and the photo button's accessibility label (the species' name in the reader's
    language) and hint are translated; records keep an empty author instead of the English
    "Unknown". About reads "Nearby {version}" from app.json instead of "Kronoberg alpha"; the
    build number needs `expo-application`, a new dependency, and is left out. Tests: 4 in
    Swedish; two old tests now check the displayed "Unknown" instead of the stored one.

- **T-314 · Record that county access is enforced in the app only** — *Claude · XS · `DONE` · deps: T-105 · review B-49*
  - ✅ TSD §3 states the limit (the home-county lock and county packs are decided on the phone;
    the server enforces catches, not counties), its effect (none on honest users; a modified
    client could collect anywhere) and the trigger for the server check (county packs selling,
    or a modified client seen), with the change to make then.
  - Follow-up, when triggered: T-315.

- **T-315 · Server-side county access** — *Claude · M · `TODO` (waits for its trigger, T-314) · deps: T-314*
  - `region_id` on collection writes; a trigger checking it against `home_region` and active
    county entitlements; `home_region` settable once (plus F-09's yearly move). Tests in a real
    Postgres, as for the free-catch rule.

- **T-316 · The sender reads only the users due** — *Claude · S · `DONE` (migration 0041 applied with this push) · deps: T-201, T-282 · review B-51 (I-09)*
  - ✅ `public.push_due_users(at, allowed_hours, min_interval_hours, only_user, ignore_slot)`
    (migration 0041, service role only) returns the users whose slot has arrived in Stockholm's
    current waking hour and who had no send today or in the last 20 hours, each with devices,
    collected ids and the last 48 hours of sends. The sender calls it instead of reading every
    opted-in user's devices, profile, collection and log each hour; the species choice stays in
    `planSends`. The smoke test asks for its one user, ignoring slot and caps, as before.
  - ✅ The slot hash is FNV-1a in SQL (`push_slot_hour`); `pipeline/tests/fixtures/send_slots.json`
    pins 40 ids, checked against the TypeScript (Jest) and the SQL (Postgres). Quiet hours come
    from the caller (`allowedHours()`), defined once. Index on `notification_log(user_id, sent_at)`.
  - Tests: 8 in a real Postgres (parity; slot arrival and self-heal; quiet hours; today and 20 h
    caps; aggregation; the smoke test; service role only; 10,000 opted in returns only the due
    ~2/13); Jest 2 (fixture) + 1 (the sender reads none of those tables). `verify.py` checks users
    cannot call it.

- **T-317 · The data version no longer makes writers wait** — *Claude · XS · `DONE` (migration 0042 applied with this push) · deps: T-275*
  - Found in the T-279 follow-up runs: Species photos failed with a statement timeout. T-275's
    version bump updated one shared row after every write statement on a species table, and the
    row lock lasts until commit, so the facts backfill (committing per language, minutes apart)
    made every other writer wait.
  - ✅ Each statement now inserts its own row in `species_data_bumps` (inserts never wait); the
    version is the row count plus the largest id, so it still changes only when data commits,
    including a writer that commits after a later one (a sequence would have exposed versions
    before their data, letting a phone cache old data under a new version). A rolled-back write
    leaves no row. A daily cron prunes to one row. The old table is dropped.
  - Tests in a real Postgres: 6 (a long open writer does not block another; a late commit still
    changes the version; rollback leaves it; pruning keeps it moving; anon reads, cannot write).
    On the old design the blocking test times out.

- **T-318 · Stacked banners share one status-bar gap** — *Claude · XS · `DONE` (visual check on a phone: Director, with T-141) · deps: T-252 · review B-38*
  - ✅ The offline, preview and other-county banners sit in one `BannerStack` that clears the status
    bar once (44 px); each banner pads only itself (8 px), so two together no longer leave a 44 px
    hole between them. The stack takes no space when no banner shows. Tests: 2. The 44 px stays a
    constant rather than the safe-area inset because App renders without a safe-area provider in
    tests; the phone check (T-141) confirms it.

- **T-319 · Group advice said as such, and counted once** — *Claude · S · `DONE` · deps: T-076, T-128 · review B-67 (part a)*
  - Help and protect advice is written per species for the **54** curated species only; the other
    ~10,000 catalogue species show their group's advice (one give and one protect text per group,
    `pipeline/media/content_templates.py`). Species with species-level advice: **54** (2026-11-19).
  - ✅ The card says so under the advice for a catalogue species ("General advice for all birds,
    not written for this species yet"), so a pledge is honest about its scope.
  - ✅ Impact shows "Different actions": a group's give (or protect) advice pledged on ten birds is
    one action; curated advice, and a species of unknown group, count per species
    (`distinctActions`). Tests: 7 logic, 2 card, 1 Impact; two old Impact tests count the new stat.
  - The scope is derived (curated → species, else group), which is exact today. Writing reviewed
    species-level advice for a first set, with a stored scope, is T-320.

- **T-320 · Species-level help and protect advice for a first set** — *Claude + native reviewer · L · `TODO` · deps: T-319 · review B-67 (part b)*
  - Write give and protect advice for a stated first set (the 300 most recorded species across
    counties), sourced from threat data, reviewed before shipping; `species_content.advice_scope`
    ('species' / 'group') replaces the derived rule; the count in T-319 is updated.

- **T-321 · The catch shows the species being caught** — *Claude · S · `DONE` (feel checked on the phone with T-141) · deps: T-069 · review B-61 (I-29, second half)*
  - ✅ The catch receives the species: its start screen names it with its group's glyph, and every
    game uses that glyph as its creature (a frog in the mammal game, a spider in the insect game,
    a snail in the plant game) instead of a fixed fox, bird, fish, butterfly or flower.
  - ✅ The plant game's subject and decoys sit on four of nine places chosen by a seed made of the
    species id and the day (`frameLayout`, `catchSeed`); "Try again" moves them too.
  - Tests: layout 3 (same seed same layout; seeds differ; four distinct on-stage places), seed 1,
    components 2. Still the same five mechanics per category: a mechanic per species is beyond
    this bug (GDD §4 asks for reskins, which this is).

- **T-322 · The offline pack: a small index read at launch, text on demand** — *Claude · S · `DONE` (launch-time measurement on the Director's phone with T-141) · deps: T-256, T-257 · review B-32 (I-05)*
  - ✅ Pack version 2: `pack.json` holds the catalogue, presence and thumbnails; card text is one
    `content-<locale>.json` per language, written before the index (so a failed download leaves the
    previous pack whole). A launch reads and parses only the index.
  - ✅ `PackSpeciesRepository` converts the catalogue on first use and reads a language's text the
    first time a card needs it, once; a missing or broken file is no text, not an error.
  - ✅ A version-1 pack already on a phone is split once on load, not discarded.
  - Tests: 2 pack layout (loading reads no text; v1 split), 2 repository (nothing read until asked,
    each language once; bad file → no text); existing pack tests now read the text files. The
    review's "within 300 ms of no pack" is a device measurement, left to T-141.

- **T-323 · An error boundary around the app** — *Claude · XS · `DONE` · deps: T-100 · review I-02*
  - ✅ `ErrorBoundary` in AppRoot: a render error anywhere shows "Something went wrong" (in the
    device's language: App's own language state is gone by then) with "Back to start", which
    mounts the app afresh; the collection is on disk and unaffected.
  - ✅ The error is reported through App's `CrashReporter` (registered for the boundary), which
    sends it to Sentry only while analytics consent has started reporting. Tests: boundary 2,
    reporter 2.

- **T-324 · Refresh presence in late August as well** — *Claude · XS · `DONE` · deps: T-172 · review I-34*
  - Spring and summer observations reach GBIF months late; the February-only refresh left newly
    recorded species out for a year.
  - Done when the data pipeline has two schedules and the load guard applies to both.
  - ✅ `data-pipeline.yml` runs on 5 February and 25 August (03:00 UTC). Both are plain `schedule`
    events, so every step behaves the same, and `supabase_load` always calls `check_load_sanity`.
    `__tests__/ciGate.test.js` pins both crons, forbids a step keyed on which schedule fired, and
    checks the guard call.

- **T-325 · Remove code that nothing uses** — *Claude · S · `DONE` · deps: — · review I-10*
  - Done when every exported function, class and constant in `lib/` has a non-test caller or a
    `keep: T-###` comment naming the task that keeps it.
  - ✅ `__tests__/unusedExports.test.js` scans `lib/` against the app, components, Edge Functions
    and scripts (tests and the generated `_shared` copies excluded) and fails on an export with no
    caller. The `InMemory*` store classes are exempt by name: they are the test doubles of each
    storage interface.
  - ✅ Removed with their tests: the bundled notification selection (`lib/notification.ts` and the
    `rarityFlavor` tuning it read; `Rng` moved to `presenceNotification.ts`), `registerCatch` (the
    database enforces the limit, T-075), `recordDelivery` and the client `notification_delivered`
    event (deliveries are counted from `notification_log`), `earnedBadges`, `hasSecondary`,
    `retentionDayIndex`, `assertAllowedLicense`, `isExpired`/`expiryMs`, `revoke`,
    `needsLanguageChoice`, `KRONOBERG_REGION`, `hasCatalog`, `isLiveForUsers`/`liveLocales`/
    `translationProgress` (a native-review gate nothing enforced; ALPHA_LOCALES decides, T-312),
    `DEFAULT_PREFS`, `proximityState`/`nearestSpot`, `regionEntitlement`, `CONTENT_SPECIES_IDS`,
    `HAS_FULL_COVERAGE`, `createSpeciesRepository`, `DELETE_ACCOUNT_URL`, and the unpaged
    `SpeciesRepository.listSpecies` / `SpeciesGateway.fetchSpecies` across every implementation.
  - ✅ Kept with a marker: `DEFAULT_RETENTION` (T-094, pinned by the pipeline test), the honest-copy
    checks (T-066, T-153), test support for bidi and the language roster (T-154, T-157) and the
    contrast palette (T-292). `cell.ts` was already gone (T-301); `seasonalWindow.ts` is wired.

- **T-326 · Catch-spot hazards: cliffs, quarries, landfills, airports** — *Claude · S · `DONE` · deps: T-049 · review I-22 (a)*
  - Done when the four new flags appear in `catch_spots.flags`, are hidden by the read policy,
    and the build summary (the density audit's input, T-050) counts what each removed.
  - ✅ `pipeline/osm/rules.py` `EXCLUSION_FLAGS` is the one list of flags; a test pins migration
    0043 (`20261119000006_catch_spot_hazards.sql`, the widened check constraint) to it, and
    `county_spots` refuses a flag outside it. Cliff edges are downloaded as lines and measured
    locally (30 m, like roads); quarries, landfills and airports are zone queries, one per flag, so
    `summary()` reports `excluded_by_flag` for each. Nine Overpass queries per county, from five.
  - ✅ Tests: rules and queries (end to end through `build_county` with canned answers: a cliff
    flags the spot 22 m away, a quarry flags the spot inside it), real Postgres (every flag stored
    and invisible to a user, an unknown flag refused), and a live verify check for a cliff spot.
  - ✅ Live (2026-11-20): 0043 applied; all 21 counties refreshed (run 44521591749 loaded 14; the
    other 7 failed on Overpass 502/504s or empty answers, fixed by T-358, and loaded in run
    44699178414). 29,757 spots; flags: cliff 372, quarry 14, airport 8, landfill 1 (new), and
    major_road 388, military 104, private 116, water 20, reserve 4,435. A flagged spot is never
    shown; 24,473 spots carry no flag and are the ones users see.
- **T-327 · Catch-spot screen: ice, hunting season and darkness** — *Claude · S · `DONE` · deps: T-326 · review I-22 (b, c)*
  - December–March, freshwater and coast spots show "Never go onto ice". Land spots show "Hunting
    season: keep to paths and wear something bright" in the county's hunting months, from a table
    in the app (one row per county, filled by T-328). "It will be dark at {time}" when sunset is
    within an hour, computed on the device.
  - Done when each line shows in its months or hour and not outside them (tests), in en and sv.
  - ✅ `lib/spotWarnings.ts`: months read on the Swedish clock; `HUNTING_MONTHS` ships empty, so no
    county shows a guessed hunting line before T-328; `sunsetAt` is the standard sunrise equation
    (within 10 minutes of the published Stockholm sunsets at both solstices, null under the
    midnight sun and in the polar night). `CatchSpotScreen` shows the lines above the safety note
    (`accessibilityRole="alert"`); the route computes them for the shown spot on each render.
    Tests: 10 rules, 2 screen.
- **T-328 · Hunting-season months per county** — *Director · XS · `DEFERRED` (v2, Director 2026-11-21) · deps: — · review I-22 (b)*
  - Fill the table T-327 reads from Naturvårdsverket's published hunting seasons (moose is the
    largest: early September in most counties). One row per county, months only.
  - ⏸ Moved to v2 (Director, 2026-11-21). v1 ships with `HUNTING_MONTHS` empty, so no hunting
    line shows; the ice and darkness lines from T-327 are unaffected.

- **T-329 · Every control has a name a screen reader can say** — *Claude · S · `DONE` · deps: — · review I-25 (labels)*
  - Done when an automated check finds a role and a name for every button, and the tier marks are
    read as words.
  - ✅ `__tests__/accessibleNames.test.js` parses every `Pressable` in `components/` and `App.tsx`:
    it needs `accessibilityRole` and either `accessibilityLabel` or readable text inside (a
    translated string, literal words, or a value that is not a glyph). It found three: the bird and
    fish play areas (only an emoji inside; labelled with their hint) and the photo-only quiz
    options ("Photo 1"…, never the species, which would answer the question).
  - ✅ Almanac cells say "European Robin, Spotted, Caught" or "Not yet spotted"; the tier totals say
    "Spotted: 3". Tests: scan 1, almanac 3.
  - Largest font size and TalkBack added to the device check (T-141).
- **T-330 · Respect the system's reduced-motion setting** — *Claude · XS · `DONE` · deps: — · review I-25*
  - With `AccessibilityInfo.isReduceMotionEnabled()` true, nothing animates for decoration (banners,
    transitions); minigame motion is the play itself and stays, slowed (T-331).
  - ✅ Found: the app has no decorative animation at all (no `Animated`, `LayoutAnimation` or
    Reanimated); only the five minigames move, on timers, and that motion is the game. So the
    setting is honoured where it matters by T-331, which starts the games in easy mode under it.
  - ✅ `__tests__/reducedMotion.test.js` fails on any file that animates without reading
    `useReducedMotion` (shown red on a throwaway file), so decoration cannot arrive ungated.
- **T-331 · Easy mode for every minigame** — *Claude · M · `DONE` · deps: T-330 · review I-25*
  - A Settings switch: double tolerance and no time limit in all five games, so a catch never
    depends on fine motor timing. The result counts the same (no lesser badge). On by default
    when the system asks for reduced motion (`useReducedMotion`).
  - ✅ Each core has an `EASY_*` config beside its default: timing windows ×2, fish ratio ½, trace
    tolerance and forgiven breaks ×2 (the drawn ring grows with it), stealth distance ½, framing
    accuracy ½. `MinigameProps.easy` switches every game to it; the bird and mammal games drop
    their give-up timers. Nothing downstream knows: a catch is a catch.
  - ✅ `lib/easyModeStore.ts` (`nearby.easyMode.v1`, erased with the device): the person's choice,
    or the system's reduced motion until they make one (`components/useEasyMode.ts`, which follows
    the setting live). Settings → Catching → Easy catching, with "Twice as forgiving, with no time
    limit. A catch counts the same." (en, sv).
  - ✅ Tests: configs 4, games 3 (no give-up in easy, still times out without), store 4, hook 4,
    Settings 2.

- **T-332 · Sweden's own Red List beside the worldwide one** — *Claude · S · `DONE` · deps: T-263 · review I-35*
  - Done when the licensing doc records the decision; if permitted, a `species.redlist_se` column
    exists and the card labels both lines.
  - ✅ Licence: SLU Artdatabanken publishes the Swedish Red List 2025 on GBIF under CC0
    (DATA-SOURCING §9, decision row, attribution line). Use.
  - ✅ Migration 0044 (`20261119000007_species_redlist_se.sql`): `species.redlist_se` (NT, VU, EN,
    CR, RE) and `region_catalogue` returns it as a new last column. `pipeline/build_redlist_se.py`
    joins species-rank records on the backbone key, the worse category winning; it refuses to
    clear the column when fewer than 1,000 species come back (the live list has 4,957).
    `species-names.yml` runs it monthly after the worldwide status.
  - ✅ The card shows "Vulnerable in Sweden · Swedish Red List (SLU Artdatabanken)" on its own line
    under the worldwide one; Settings credits the list. Data deficient and absent stay silent.
  - ✅ Tests: pipeline 5, real Postgres 5, mapping 1, card 2.
  - ✅ Live (0044 applied; first load by `species-names.yml`, 2026-11-19): 888 catalogue species
    carry a Swedish line: NT 453, VU 258, EN 128, CR 33, RE 16.

- **T-333 · Raise coverage where it was thin** — *Claude · S · `DONE` · deps: — · review I-17 (part)*
  - Done when each listed file is at or above 85 % lines and the floors match the achieved level.
  - ✅ `CatchSpotRoute.tsx` 0 → 100 % (end to end on fakes, with the ice line in January and the
    location prompt), `supabase.ts` 8 → 100 %, `countyCacheFiles.ts` 15 → 100 %,
    `speciesRepositoryFactory.ts` 71 → 100 %, `travelStore.ts` 45 → 91 %, `useCollection.ts`
    74 → 91 % (every action, the foreground sync, a failed sync, a failed save), `catchSpotStore.ts`
    100 % (T-291).
  - ✅ Floors raised to statements 91, branches 85, functions 86, lines 93 (achieved 91.9 / 85.7 /
    87.1 / 93.8), each just under so one new untested function does not turn CI red.
  - Learned: Expo's Babel preset captures `process.env` when a module loads; a test that replaces
    `process.env` instead of setting keys is invisible to the code under test.
  - `App.tsx` (76 %) is T-334.
- **T-334 · App.tsx coverage to 85 %** — *Claude · M · `DONE` · deps: T-333 · review I-17 (rest)*
  - The flows the review found most bugs in run through App: drive them at App level (catch with a
    spent allowance, a notification tap over an open sheet, account deletion, sign-in) until App is
    at 85 % lines, then raise the floors again.
  - ✅ App.tsx 76 → 85.2 % lines. `App.test.tsx`: Android back from every overlay reachable without a
    backend (Settings, export, delete confirmation, Badges, Impact, "I saw…"), and the preview-mode
    refusals (a blocked permission opens the phone settings; no fix; a position outside Sweden).
  - ✅ New `AppConfigured.test.tsx`: App with a backend configured, which no test reached before (a
    third of App). A chainable fake client answers every query empty; species come from the bundled
    set. Covered: Store, Counties, Family, Link email, Access code and Sign in open and close with
    back; the export with its server parts, and with them unreadable (the export still opens and
    lists them as unavailable); deletion refused by the server leaves the phone untouched, then
    succeeds; from a card, a report is sent, and an unmapped county's catch spot leads to the catch.
  - ✅ Floors raised to statements 93, branches 87, functions 89, lines 94 (achieved 93.7 / 88.4 /
    89.9 / 95.2).

- **T-335 · One Supabase client with generated types** — *Claude · M · `DONE` · deps: T-308 · review I-03*
  - Done when `createClient` is called once; no `as unknown as` cast remains for a Supabase client;
    CI fails when the generated file is stale.
  - ✅ `lib/database.types.ts` generated from the live project; `getSupabase()` returns
    `AppClient = SupabaseClient<Database>`. All four casts in App are gone: the catch-spot, sound,
    export and entitlement sources and the eight gateways that took an untyped client now take
    `AppClient`, so their selects are checked against the schema (shown: a misspelled column fails
    to compile). Their narrow hand-written client interfaces were deleted; the fakes in tests are
    cast at the call instead.
  - ✅ `db-migrate.yml` regenerates the types after `apply` and `verify` and fails on any difference;
    `__tests__/ciGate.test.js` pins the step and the cast-free App.
  - Decided: the hand-written row interfaces stay rather than be deleted. The database types text
    columns as `string`; the app's rows name the values it understands, and `asRows` narrows to them
    in one place, refusing error-typed rows (TSD §3). Learned: a union of two tables in a narrow
    client interface made TypeScript give up comparing it with the generated client ("excessively
    deep"), which is why the narrow interfaces went rather than staying beside the types.

- **T-338 · A staging Supabase project** — *Director · `WONTFIX` (Director, 2026-11-19) · review I-15*
  - Not now. Migrations stay tested on real Postgres in CI (`pipeline/tests/*_pg.py`) and checked
    live with `db-migrate.yml` `verify` (rolled back), which is the substitute until a second
    project is worth its cost.

- **T-336 · Invasive mark on the card** — *Claude · S · `DONE` · deps: T-332 · review F-01 (invasive)*
  - Done when `species.legal_status` is loaded, the card shows the line for every species with a
    status, a test checks an invasive species, and the source is in DATA-SOURCING-LICENSING.md.
  - ✅ Source: the EU Union list (Regulation (EU) 1143/2014, to the 2025 update) from INBO's CC0
    GBIF checklist, 117 species; SLU's Swedish copy predates the 2022 update (DATA-SOURCING §10).
  - ✅ Migration 0045 (`20261119000008_species_legal_status.sql`): `species.legal_status`
    ('protected' / 'invasive'), returned by `region_catalogue`; `lib/database.types.ts` follows.
    `pipeline/build_legal_status.py` writes only `invasive` (protected rows untouched) and refuses
    to clear when fewer than 80 come back; `species-names.yml` runs it monthly.
  - ✅ Card: "🚫 Invasive in Sweden: do not plant, spread or release it (EU Regulation 1143/2014)",
    a "Report where you saw it" link (invasivaarter.nu), fixed give advice about not spreading it in
    place of the generated one (which could suggest letting a plant grow), pledge "I won't spread it".
  - ✅ Tests: pipeline 3, real Postgres 2, mapping 1, card 2.
  - ✅ Live (2026-11-19): 0045 applied; the first load marked 32 species invasive, 16 of them in
    the catalogue (Acridotheres tristis, Ailanthus altissima, Alopochen aegyptiaca, Celastrus
    orbiculatus, Elodea nuttallii, Heracleum mantegazzianum, Impatiens glandulifera, Lepomis
    gibbosus, Lysichiton americanus, Myriophyllum heterophyllum, Nyctereutes procyonoides, Ondatra
    zibethicus, Oxyura jamaicensis, Reynoutria japonica, Reynoutria sachalinensis, Trachemys
    scripta). The other 16 are below the noise filter; 85 of the 117 are not among Sweden's species.
- **T-337 · Protected mark on the card** — *Claude · M · `DONE` · deps: T-336 · review F-01 (protected)*
  - Parse the Species Protection Ordinance (SFS 2007:845, as amended to SFS 2026:1504, from
    data.riksdagen.se): annex 1 animals marked N or n and plants marked N, and annex 2 with its
    levels (strict, reinforced, basic, limited) and county limits; family-level entries (all
    orchids) by GBIF family. Every wild bird is protected (4 §) with hunting excepted, so birds get
    their own wording. Write `legal_status = 'protected'` and a level; card copy per level.
  - The Director signs off the copy before it ships (legal wording).
  - ✅ Director, 2026-11-21: Claude does it in full; no human reviewer ("no harm in extra
    protection"). Recorded in DATA-SOURCING-LICENSING §11.
  - ✅ `pipeline/build_protected.py` parses the text from data.riksdagen.se (consolidated to SFS
    2026:1504): annex 1 gives 866 N/n entries (birds are left to 4 §), annex 2 188 rows with their
    level, three family entries and one county limit (ramsons, Kalmar and Stockholm). Skipped:
    subspecies (the Gotland grass snake must not mark the grass snake; the bottnica subspecies must not
    mark field wormwood) and populations outside Sweden ("ej svenska", "endast spanska"). Names are
    matched EXACT on the GBIF backbone, synonyms to the accepted key ("Bufo calamita" → natterjack),
    and joined on `gbif_key`, so curated ids match too. Family entries take the family's species with
    records in Sweden; a species listed on its own keeps its own level; the strongest listing wins
    (strict > annex > reinforced > basic > limited). Every bird gets `bird`. Refuses to write when
    the annexes parse short. Runs monthly after the invasive step in `species-names.yml`.
  - ✅ Invasive wins: `build_legal_status.py` now overwrites `protected` (an invasive bird is still a
    wild bird under 4 §, but the card must warn against releasing it) and also matches on
    `gbif_key`, which it missed for curated species.
  - ✅ Migration 0052 (`20261121000002_species_protection.sql`): `species.protection` and
    `protection_regions`, with checks; `region_catalogue` returns `protection` and
    `protection_local`, and in a county outside a limit neither the level nor the protected status.
    Verify: the catalogue returns the level; every protected species has one. Types follow.
  - ✅ Card: "🛡️ Protected in Sweden …" (sv "Fridlyst i Sverige …") under the name, worded per level
    and organism in `lib/protection.ts`: birds (4 §), animals at strict/reinforced/annex level (no
    catching, harming, disturbing, damaging breeding or resting places), animals at basic level (no
    catching, harming, collecting, taking eggs, spawn or nests), plants and fungi (no picking, digging
    up, damaging), limited (no uprooting, no picking to sell). "In this county" for a county limit.
    "Hunting has its own rules" for birds and mammals, "Fishing …" for fish (6 b §).
  - ✅ Tests: parser 12, real Postgres 4, copy 7, mapping 1, card 4.
  - ✅ Live (2026-11-21): 0052 applied and verified; the monthly `species-names` run parsed 866
    annex 1 entries and 188 annex 2 rows and matched 1,331 species on GBIF (69 names are not on the
    backbone as written: misspellings in the ordinance and non-Swedish species; none is in the species
    table). Catalogue species marked: bird 515, annex 77, basic 52, reinforced 23, strict 12, limited
    11 (690 in all; the three invasive birds keep their invasive mark). Spot checks: ramsons limited
    and local in Kalmar and Stockholm, unmarked in Kronoberg; hedgehog reinforced; eel strict; common
    toad, grass snake and heath spotted orchid basic; lynx and wolf annex; field wormwood and ragwort
    unmarked (subspecies-only entries); Egyptian goose invasive.
- **T-339 · Confirm the invasive-species reporting link** — *Director · XS · `DONE` · deps: T-336*
  - `INVASIVE_REPORT_URL` in `lib/legal.ts` is https://www.invasivaarter.nu/, which forwards to
    Artportalen's form for wanted invasive species. Confirm it is the page to send people to.
  - ✅ Director, 2026-11-21: the link is the right page.

- **T-340 · Arriving soon / leaving soon on This Week** — *Claude · S · `DONE` · deps: T-261 · review F-02*
  - Done when the lists are computed by a pure, tested function from monthly counts, are empty
    rather than padded when no species qualifies, and the honesty test covers their strings.
  - ✅ `lib/seasonShift.ts`: arriving = next month's records ≥ 3 × this month's and ≥ 20; leaving =
    next month's < ¼ of this month's, with ≥ 20 this month (the spec left leaving's floor open; one
    stray record is not a departure). Biggest change first, at most 5 each, December wraps to
    January, rows without monthly counts are skipped. `liveThisWeek` describes them in the same
    read as the list.
  - ✅ This Week shows two strips of photo cards above the list, only when non-empty: "Usually
    arrives in {county} in {month}" and "Usually much rarer in {county} from {month}" (sv: "Brukar
    …"). The catalogue honesty test scans them; a test also requires "usually" / "brukar".
  - ✅ Tests: rules 5, live 1, screen 3.

- **T-341 · Notification choices: stored and honoured by the sender** — *Claude · M · `DONE` · deps: T-316 · review F-03 (server)*
  - Done when `planSends` honours each setting (a test for each) and the defaults equal today's
    behaviour. The Settings screen that writes them is T-342.
  - ✅ `lib/notifPrefs.ts`: frequency daily / every other day / weekly (gaps 20 / 44 / 164 h; "every
    other day" rather than the review's "3 a week", which a gap cannot promise), window morning /
    midday / evening inside the fixed waking hours, groups bird / mammal / insect / plant / other.
    A stored value the sender cannot read falls back to today's behaviour.
  - ✅ Engine: the gap replaces the 20 h cap, the slot is hashed within the window (a missed window
    waits for tomorrow rather than sending late), and the choice draws only from chosen groups.
    `planSends` carries each user's choices. Tests: module 6, engine 3, planner 2.
  - ✅ Migration 0046 (`20261119000009_notif_prefs.sql`): `profiles.notif_prefs` with a validating
    check, writable by its owner only (column grants); `push_due_users` applies window and gap,
    returns the choices and seven days of sends. Real Postgres: owner writes and cannot touch
    anything else, six invalid shapes refused, window, frequency, defaults (10 tests); live verify
    checks both; `__tests__/notifPrefsParity.test.js` keeps SQL and TypeScript numbers equal.
  - ✅ The sender reads each species' group with its presence and passes the choices through.
- **T-342 · Notification choices in Settings** — *Claude · S · `DONE` · deps: T-341 · review F-03 (app)*
  - Settings → Notifications: frequency, window and groups, written to `profiles.notif_prefs`,
    shown only while notifications are on (consent stays the master switch).
  - ✅ `components/NotifChoices.tsx` under the consent switches: how often, time of day (any /
    morning / midday / evening, with their hours), about which groups; en and sv. The last group
    cannot be turned off (that would be "never", which is the consent switch); all on is stored as
    no choice. `lib/notifPrefsGateway.ts` reads and writes the user's own row, storing only what
    differs from the default. `components/useNotifPrefs.ts` reads once notifications are on and
    shows nothing until then, so defaults never overwrite stored choices; a change shows at once
    and saves in the background. Tests: component 2, toggle 3, gateway 3, hook 3, Settings 2.

- **T-343 · Offer the mother tongue at onboarding** — *Claude · XS · `DONE` · deps: T-312 · review F-05*
  - Done when a device language list `['ar-SE', 'sv-SE']` shows the offer for Arabic, `['sv-SE']`
    shows nothing, and No leaves dual display off.
  - ✅ `motherTongueOffer` (`lib/i18n/contentLocale.ts`): the first language in the phone's own
    list (`deviceLanguageTags()`, all of `getLocales()` in order) that has content and is not
    Swedish or English. The welcome screen asks "Also show species in العربية?" (the endonym)
    with Yes / "No, thanks"; Yes turns dual display on with that language, No only closes the
    offer. Opt-in, off by default. Tests: offer 3, onboarding 3.

- **T-344 · Pledge follow-through: mark a pledge done** — *Claude · M · `DONE` · deps: T-319 · review F-08 (done part)*
  - Done when "done" is stored, exported and counted. The reminder in the pledge's month is T-345.
  - ✅ `CollectionRecord.helpedDoneAt` (`collection.helped_done_at`, migration 0047 with a check
    that a done needs a pledge). `markHelpedDone` in every store and the offline outbox; only a
    pledged species can be done, the first time counts, and a merge keeps the earliest from
    either side. The export carries it with the record.
  - ✅ The card's pledge line reads "You pledged this" + "Mark as done", then "Done ✓ Thank you";
    Impact shows "Pledges kept" beside the pledges. Community totals are unchanged: a kept pledge
    was a pledge, so it was already counted. Honour system, as the pledge.
  - ✅ Tests: store 2, merge 1, outbox 1, Impact 2, card 2, real Postgres 2.
- **T-345 · Pledge reminders in the pledge's month** — *Claude · S · `TODO` · deps: T-320, T-344 · review F-08 (reminder)*
  - Needs a month per give/protect text, which comes with species-level advice (T-320). Then one
    reminder in that month ("Time to put up the nest box you pledged"), never an upsell (#4).
- **T-346 · Sign in on a second device** — *Claude · — · `DONE` (= T-271) · review F-10*
  - The review lists it only because it is the basis of "the same almanac on phone and tablet";
    it is the same change as B-07, built in T-271. No separate work.

- **T-347 · Field notes on a sighting** — *Claude · M · `DONE` · deps: — · review F-07 (text)*
  - Done when notes survive restarts, account deletion removes them, and the export lists them.
  - ✅ `lib/fieldNotes.ts` (pure: add, list, parse; at most 1,000 characters, a YYYY-MM-DD date,
    today by default) and `lib/fieldNotesStore.ts` (`nearby.notes.v1`, so `eraseDevice` removes it
    by prefix; App also clears the notes in memory). A spotted species' card shows "Your notes" and
    "Add a note"; the editor says notes stay on the phone and no place is attached. The export's
    device section lists them as text. Tests: model 5, component 3, hook 2, card 2.
- **T-348 · Photos on field notes** — *Claude + Director · S · `DONE` · deps: T-347 · review F-07 (photos)*
  - An optional photo from the camera or gallery, kept on the phone and exported as a file name.
    Needs `expo-image-picker` (free, Expo's own; the reason to record when adding it) and a new
    build to reach phones.
  - ✅ `expo-image-picker` ~57.0.21 (MIT, Expo's own, free): the only way to take a photo or pick
    one from the gallery without writing native code; added for this. Its plugin in app.json sets
    the camera and photo permission texts and turns off the microphone (no video).
  - ✅ In the note editor: "Take photo" / "Choose photo", a preview with "Remove photo", and the
    photo under each saved note. One image, recompressed (quality 0.6), metadata not requested.
    The file is copied into the app's own `notes` folder under the note's id
    (`lib/notePhotos.ts`), after the note is checked, so a refused note leaves no file; the note
    and the data export hold only the file name (a stored name that is a path is dropped). Account
    deletion removes the folder. Never uploaded: "The photo stays on this phone too".
  - ✅ Tests: model 2, folder 2, picker 2, hook 1, editor 2, deletion 1. Reaches phones with the
    next build; the Director checks camera and gallery on the device (T-141).

- **T-349 · Move home county once a year** — *Claude · S · `DONE` · deps: T-314 · review F-09*
  - Done when a second move within 365 days is refused by the server (verify check), the
    collection is kept, and This Week reloads for the new county.
  - ✅ Migration 0048 (`20261119000011_home_move.sql`): `profiles.home_region_moved_at`, written
    only by a trigger (no client grant). The first county is free; a change records the date; a
    second change within 365 days raises `home_move_limit` with the next possible date; re-sending
    the same county is not a move. Real Postgres: 4 tests; live verify: 3 checks.
  - ✅ Settings → "I've moved" (with a backend and a home county): one location fix, the county it
    finds, "Make Stockholm my home" with "once a year, your collection stays"; or why not (still at
    home, outside Sweden, no fix, or moved less than a year ago, with the date). On success the
    phone's lock is replaced (`HometownStore.replace`) and This Week and the Almanac follow the new
    county; the collection is untouched. Tests: logic and gateway 6, screen 3, app flow 1.
  - Note: this is a server rule on moves only. Which county a user may collect in is still
    enforced on the phone (T-314, T-315).

- **T-350 · Weekly recap notification** — *Claude · S · `DONE` · deps: T-341, T-340 · review F-04*
  - Done when the planner produces at most one recap per user per ISO week (test) and the copy
    passes the honesty test.
  - ✅ A user who chose "weekly" gets, on Sundays only, "This week in {county}: {n} species active
    this season that you haven't met yet; {m} usually arrive next month" instead of a species
    (`planSends` → `PlannedSend.recap`; counts within the chosen groups; `arrivingCount` from
    T-340's rule, uncapped). The same cadence and slot gates apply, so Sundays only and the daily
    cap make it at most one a week; nothing to say means no recap. Tapping opens This Week
    (`data.view = 'thisWeek'`, `isRecapTap`).
  - ✅ Migration 0049 (`20261119000012_notification_kind.sql`): `notification_log.kind`
    ('species' / 'recap'); a recap has no species, a species send must name one. The sender reads
    county names from `regions` and logs recaps like any send, so the caps count them.
  - ✅ Tests: planner 5 (Sunday, other days, twice the same Sunday, a week later, nothing to say),
    message 1, tap 1, real Postgres 1; the catalogue honesty test scans the copy.

- **T-351 · Name trainer** — *Claude · M · `DONE` · deps: — · review F-06*
  - Done when the schedule (1 / 3 / 7 days) is a tested pure function, the state is in the data
    export, and only species with a sourced name in both languages are used.
  - ✅ `lib/nameTrainer.ts` (pure): "Still learning" brings a card back after 1, then 3, then 7
    days and weekly after that; "Knew it" retires it. Today's deck is the cards that are due, then
    species never asked, at most 10. The language beside Swedish is the second language when one is
    on, else the app language, else English. A card needs a sourced name in both (bundled or from
    the database; an English "name" that is only the binomial does not count): a fallback name
    would teach a wrong word.
  - ✅ Almanac → "Learn the names" (after a first sighting): the photo first, then "Show the names"
    turns to the Swedish name and the other one; "Knew it" / "Still learning". No upsell (#4).
    The schedule lives on the phone (`nearby.nameTrainer.v1`, so `eraseDevice` removes it; App also
    clears it in memory) and the export's device section lists it as `nameTrainer`.
  - ✅ Tests: schedule and languages 6, screen 3, hook 1, Almanac entry 1, app flow 1.

- **T-352 · "Often confused with" on the card** — *Claude · XS · `DONE` · deps: — · review F-13*
  - Done when the section shows when at least one lookalike has a photo, and never shows the same
    photo twice (as T-253).
  - ✅ `lib/confusedWith.ts` (pure): up to three species of the same genus in the county, each with
    a photo, the commonest there first; the T-253 picture check is shared with the quiz (moved
    here with `genusOf`). Only the genus counts: the quiz falls back to anything of the same group
    to fill four choices, but a card claiming a moose is "often confused with" a roe deer would be
    wrong, so a species with no genus mate in the county shows no section.
  - ✅ The card lists them with photo and name; each opens its own card. Tests: model 3,
    component 2, card 1.

- **T-353 · County nature calendar** — *Claude · S · `DONE` · deps: T-261 · review F-12*
  - Done when the view is generated by a tested pure function, and months with fewer than 10
    qualifying species show fewer.
  - ✅ `lib/natureCalendar.ts` (pure): for each month, the county's species with the most records
    that month (`county.monthCounts`), at most 10; a species with no record in a month does not
    count for it; ties by id. Almanac → "Nature calendar": twelve months from this one, each species
    opening its card; the subtitle says these are past years' records (#1), and a county without
    monthly counts yet says so. Tests: model 2, screen 2, Almanac entry 1, app back 1.

- **T-354 · Report a real sighting to Artportalen** — *Claude · XS · `DONE` · deps: — · review F-15*
  - Done when the link opens and no location or account data is passed.
  - ✅ The card links "Seen it? Report it to Artportalen ↗" to `ARTPORTALEN_URL`
    (`https://www.artportalen.se/`, `lib/legal.ts`), with nothing in the link: reporting is the
    user's own act on SLU's site, under its own account. An invasive card keeps only its own report
    link (T-336). Tests: link and exact URL 1, invasive card 1.

- **T-355 · Caught-tier badges and county completion** — *Claude · S · `DONE` · deps: T-297 · review F-16*
  - Done when the rules are in `lib/badges.ts` with tests, computed over the home county (B-27).
  - ✅ Badges for 1 / 10 / 25 species caught, and one per group caught ("Caught one of the
    birds"). The group ones appear after a first catch, as the recognised ones do, so a new user
    is not shown ten locked goals at once. Badges → "{county}: x of y species spotted" over the same
    home-county list the badges use (`countyCompletion`). Earned catch badges are remembered like
    the others (T-297). Tests: rules 3, screen 1 (and the existing totals moved from 17 to 20).
  - Note: the list is the home county plus anything collected elsewhere (T-208), so a species
    spotted outside the county counts in both x and y; the figure stays a fraction of a real list.

- **T-356 · Gift and promo codes** — *Claude · S · `DONE` · deps: T-237 · review F-19*
  - Done when a code grants only its stated entitlement, with budget and expiry enforced (verify
    checks).
  - ✅ Migration 0050 (`20261119000013_promo_codes.sql`): `reviewer_codes.grants` (default: the
    Full Game and every county, so the Play review code is unchanged), limited by a check to 1–3 of
    `full_game`, `all_regions`, `region_SWE_<n>_1`. Family is left out on purpose: it makes the
    redeemer a household owner who can add five accounts. `redeem_reviewer_code` grants each named
    entitlement through `set_entitlement`; hashing, budget and expiry as in T-237. Real Postgres: 4
    tests; live verify: 2 checks.
  - ✅ `pipeline/promo_code.py --label … --grant … --uses … --expires YYYY-MM-DD` prints the code
    once (12 characters from 30 that cannot be misread, ≈ 59 bits) and the SQL holding only its
    hash, for the Supabase SQL editor. The app's "Access code" screen already redeems any code.
    Tests: 3.

- **T-357 · Seasonal events from the county's records** — *Claude · M · `DONE` · deps: T-261 · review F-17*
  - Done when no event is shown in a county where its data does not show it (replaces B-17's fix).
  - ✅ `lib/seasonalEvents.ts` replaces the four fixed Kronoberg windows (`lib/liveEvents.ts`,
    removed). Each event has a curated name and an indicator (a species, or a whole group) and is
    shown in a county only in the months its records there show it: an *arrival* is the first
    month in its window with ≥ 4× the previous month's records and ≥ 5% of the year's (swifts and
    cuckoos: May in Kronoberg); a *peak* is the window's months with ≥ 70% of the busiest month
    (cranes: March and April). Fewer than 100 records: shown nowhere. Thresholds were set against
    the live counts of four counties (Kronoberg, Stockholm, SWE.11_1, SWE.12_1).
  - ✅ Events: crane gathering, swift arrival, cuckoo arrival, mushroom season (all fungi summed),
    salmon run. The salmon run has 11 records in Kronoberg, so it is no longer claimed there; the
    mushroom season shows nowhere yet because the catalogue holds no fungi (checked live: no
    `fungus` category), and appears by itself once they are added (F-21). "First frost" went: no
    species record shows frost. Copy says "usually" and "most recorded here", never "now" (#1).
  - ✅ This Week shows the events App derives from the shown county's list; the preview shows
    none. Tests: model 6, strip 2, visuals 2.

- **T-358 · An empty Overpass answer to the spots query is retried** — *Claude · XS · `DONE` · deps: T-326*
  - The 2026-11-19 refresh (run 44521591749) lost 7 of 21 counties: SE-H, SE-T, SE-M and SE-E to
    502/504s after every retry, and Gotland, Gävleborg and Uppsala to "spots: none found", an
    HTTP 200 with no elements and no remark (a server without its area index). The other 14 loaded.
  - ✅ `OverpassClient.run(require_elements=True)` counts an empty answer as a failure and retries
    on the other server, as a timeout remark already is; the spots query uses it (a county is never
    empty). Test 1. The 7 counties are fetched again in their own run.

- **T-359 · Classroom mode** — *Claude + Director · L · `DEFERRED` (v2, Director 2026-11-20) · deps: — · review F-20*
  - A teacher's group of up to 35 pupils with a shared class list (counts per species only, never
    which pupil spotted what) and a printable species list for the school's county. Needs new
    tables like households, the children's-consent rules of B-53, and per-school agreements, so it
    waits for v2. Until then a teacher can give a class access with a promo code (T-356).

- **T-360 · Interface in the largest immigrant languages** — *Claude + Director · L · `DEFERRED` (v2, Director 2026-11-20) · deps: — · review F-22*
  - Menus in Arabic, Somali, Persian and Tigrinya, with right-to-left layout for Arabic and
    Persian: about 1,000 interface strings per language (the review counted 349; the app has
    grown), each reviewed by a native speaker, and a device check of every screen. In v1 these
    users read species content in their language beside Swedish (second-language display, T-150);
    Arabic stays a second language only, never the app's own.

- **T-361 · Navigation library (expo-router)** — *Claude · `DEFERRED` (v2, Director 2026-11-20) · deps: — · review I-01*
  - Replace App.tsx's screen-selection chain and hand-ordered back list with expo-router routes and a nearby://species/<id> link. A rewrite touching every screen; deferred so testers meet the screens as tested today (the back-button behaviour is covered by the existing tests).

- **T-362 · Home-screen widget** — *Claude · `DEFERRED` (v2, Director 2026-11-20) · deps: — · review F-11*
  - An Android widget with the last notified species (photo, name, "active this season"), tap opens the card. Needs a native widget library, a config plugin, a new build and a device check.

- **T-363 · Dark mode** — *Claude · `DEFERRED` (v2, Director 2026-11-20) · deps: — · review I-26*
  - A dark palette in lib/theme.ts (T-292) and userInterfaceStyle automatic, with screenshot tests and the contrast test for both palettes. Touches every screen's colours.

- **T-364 · Winter content** — *Claude · `DEFERRED` (v2, Director 2026-11-20) · deps: — · review F-21*
  - Tracks and signs, feeder birds, evergreens, lichens and mosses, with a winter ordering for This Week. The catalogue has no fungi, lichens or mosses today (checked live 2026-11-20), so this starts with a data run (taxa, content in every locale, photos); the mushroom-season event (T-357) appears by itself once fungi are in.

- **T-365 · Offline map tiles** — *Claude · `DEFERRED` (v2, Director 2026-11-20) · deps: — · review F-18*
  - Save the map around a catch spot for offline use. OpenFreeMap's terms (tos, updated 2026-10-14) allow app offline downloads of at most 3,000 tiles or 50 MB each, with at most 4 parallel requests and an app-identifying User-Agent; MapLibre Android fixes 20 requests per host (MLRNTransformRequestModule), so complying needs a library patch, OpenFreeMap's agreement, or self-hosted tiles. Until then a saved spot works offline without the background map.

- **T-366 · Minigame motion off the React render loop, and haptics** — *Claude · M · `DONE` · deps: — · review I-06*
  - Done when no minigame calls `setState` on a timer more often than every 200 ms, success and
    failure trigger a haptic, and it is checked on the Director's test phone (that check is listed
    in T-141).
  - ✅ The bird ring is one native-driver loop; the fish's drift and the insect's flight are
    native-driver paths over elapsed time (`lib/minigame/motion.ts` samples the same functions the
    scoring tick uses, every 50 ms, within a pixel); the reel band starts a native glide at the
    tick's own speed on each press and release. The scoring ticks are unchanged but set no state;
    the "in the band" / "on the path" cues re-render on a change, at most every 200 ms. The stealth
    game already ticked every 200 ms. Rejected: Animated values set from the tick, which in tests
    (and on Fabric) still re-render the animated component each time; Reanimated, a dependency the
    native driver made unnecessary.
  - ✅ `expo-haptics` (~57.0.3, Expo's own free module; added for this feedback, no permission
    needed): MinigameShell vibrates "success" or "error" once when a result appears.
  - ✅ Tests: renders per 4 s of play ≤ 23 for each timer game (a Profiler count, one act per 20 ms
    so React cannot batch ticks; it was 66–133), path sampling 2, haptics 1.

- **T-367 · End-to-end tests on an emulator** — *Claude · M · `DONE` · deps: T-366 · review I-12*
  - Done when the five flows pass on the emulator and the workflow file is committed.
  - ✅ `.github/workflows/e2e.yml` (manual): builds a release APK for x86_64 with
    `EXPO_PUBLIC_E2E=1` and a placeholder `google-services.json` (`scripts/e2eGoogleServices.js`;
    the real file never enters CI), starts an Android 14 emulator and runs Maestro (free, pinned
    1.39.13) on `.maestro/`: onboarding with location allowed; spot, catch and pledge; out of free
    catches; data export; account deletion. Against the live backend with the public client keys.
  - ✅ The emulator stands at Gamla Evedal, Kronoberg (56.92369, 14.81930), where a park and a
    bathing place are 2 m apart, so land and freshwater species are in catch range. If that spot
    leaves the data, the flows need a new one.
  - ✅ A timing game cannot be played reliably by a script, so the test build adds "Win (test
    build)" to the minigames (`lib/e2e.ts`, Director 2026-11-20). Expo inlines the variable at build
    time; a test checks that no EAS profile or app config sets it and only e2e.yml does. This Week
    rows carry `thisweek-row-<n>` ids for the flows; a test checks every plain label a flow taps is
    an English string of the app. Tests: switch 2, build checks 4.
  - ✅ Green on 2026-11-20, run 44810539244 (run 8): all five flows on an Android 14 emulator (Pixel
    6 profile) against the live backend. On the way, run 3 found a real crash on every Android
    phone (T-369: no Intl.PluralRules in Hermes, This Week threw after onboarding). The other
    failures were the flows and the emulator: the keyboard over "Continue" on the default 320x640
    screen, a slow first start and first location fix, the "🎣" before "You caught", and the
    emulator's own launcher freezing ("Pixel Launcher isn't responding", runs 4 and 7; the
    workflow now hides such dialogs and the flows answer "Wait"). The error screen now writes what
    it caught to the device log, which the workflow keeps beside the screenshots.

- **T-368 · Share a species as an image** — *Claude · S · `DONE` · deps: — · review F-14*
  - Done when the shared image contains the photo credit line (licence condition).
  - ✅ The card's share button opens a sheet with a preview card: photo, name, "Active in
    {county} this season" (or Sweden), the photo credit (`attributionFor`), "Found with Nearby".
    "Share as image" draws it on the phone and hands the PNG to the system share sheet; "Share as
    text" sends the message as before, and is used when the phone cannot share files. No upsell.
  - ✅ New dependencies, both MIT and free: `react-native-view-shot` 5.1.0 (draws the view as an
    image) and `expo-sharing` ~57.0.26 (React Native's Share cannot send a file on Android). Native
    modules: they reach phones with the next build.
  - Not done, on purpose: the `nearby://species/<id>` link. A custom-scheme link is not clickable in
    messengers, and opening a card from one needs deep-link routing, which went to v2 with the
    navigation rewrite (T-361).
  - ✅ Tests: the words and the credit 2, sheet 2 (the credit is drawn on the captured view; the
    text fallback), card 1 updated.

- **T-369 · Crash on This Week on Android: no Intl.PluralRules in Hermes** — *Claude · XS · `DONE` · deps: T-309 · found by T-367*
  - The third emulator run showed "Something went wrong" right after onboarding. The plural forms
    (T-309) called `Intl.PluralRules`, which Hermes on Android does not implement (only Collator,
    DateTimeFormat and NumberFormat); every string with a `{count}` threw, This Week's subtitle
    first. Jest runs on Node, which has it, so no test could see it. Every phone would have crashed
    on first launch.
  - ✅ `pluralIsOne` uses `Intl.PluralRules` when the engine has it, else "exactly 1", the rule of
    English and Swedish, the interface languages. A scan test (`__tests__/hermesIntl.test.js`)
    fails on any unguarded use of an Intl API Hermes lacks. Tests: fallback 1, scan 1.

- **T-370 · Residents no longer "arrive" or "leave"** — *Claude · XS · `DONE` · deps: T-340*
  - The emulator screenshots (T-367) showed wild boar, a clubmoss and Swedish whitebeam under
    "Usually arrives in Kronoberg in December". Checked against GBIF (2026-11-20): the boar's
    December records (10 in November, 32 in December over 16 years) are live sightings, tracks in
    snow and foraging, from Artportalen; no hunting-bag or roadkill dataset contributes, and moose
    and roe deer records fall during the hunting season rather than rise. So it was not hunting
    reporting: a resident's quiet month followed by a busier one passed the 3× rule.
  - ✅ An arrival now also needs the three months up to it, and a departure the three months after
    it, to average at most 10% of the species' busiest month (`SHIFT_ABSENT_SHARE`); the weekly
    recap's count uses the same rule. Kronoberg, live: all three December "arrivals" drop; April →
    May keeps 665 (cuckoo, swift, warblers…) and drops 24 (residents such as silver birch and
    slow-worm, and the pied flycatcher, already there in April). Tests: residents 2.

- **T-371 · "You caught a Great Tit!"** — *Claude · XS · `DONE` · deps: —*
  - The emulator screenshot (T-367) read "You caught Great Tit!". English now takes "a"/"an" by
    sound (`lib/i18n/article.ts`: "an Osprey", "a Eurasian Jay", "a Ural Owl"). Swedish read "Du
    fångade Talgoxe!", equally without its article, and Swedish needs the noun's gender (en/ett),
    which the data does not hold, so it is reworded to "Talgoxe – fångad!". Tests: article 9,
    title 1.

- **T-372 · A leaf for plants; scientific names in italics** — *Claude · XS · `DONE` · deps: —*
  - The emulator screenshot (T-367) showed the clubmoss *Huperzia europaea* as a 🌼 with its
    binomial for a name. Its Swedish name is in the data ("äkta lopplummer", Dyntaxa); no source has
    an English one for this recent split, so English falls back to the binomial, which is honest.
  - ✅ Plants without a photo show 🌿, not 🌼 (clubmosses, ferns and horsetails are plants too),
    in every place the group glyph appears. On This Week a name or detail line that is the
    scientific name is set in italics, as field guides print it, so it is not read as a common
    name. Test 1.
- **T-373 · Duplicate species in the catalogue** — *Claude · S · `DONE` · deps: —*
  - 19 scientific names appear twice among catalogue species (38 rows, 2026-11-20), e.g. *Huperzia
    selago* (gbif:8190643 accepted, gbif:2688495 "doubtful" in GBIF), *Carex capitata*,
    *Glareola nordmanni*: two cards for one species, with records split between them.
  - Merge each pair into GBIF's accepted key: presence and media summed or kept from the accepted
    one, collection rows re-pointed (a user who spotted both keeps one), the other left out of the
    catalogue; and make the catalogue build skip doubtful keys so it cannot recur. Real Postgres
    tests for the re-pointing; a live count before and after.
  - ✅ Migration 0051 (`20261121000001_species_aliases.sql`): `merge_species(from, into)`, service
    role only. Collection rows are re-pointed; a user with both keeps one row, the one holding the
    catch, re-pointed rather than re-dated, because writing `caught_at` would fire the free-catch
    trigger and spend a catch twice. Recognitions, send log and reports follow; presence adds up
    per county (they are different records); content and photo fill only what the accepted key
    lacks; the old key leaves the catalogue. `species_aliases` records the pair, and a trigger
    sends a phone's later write for the old id to the new one. Real Postgres: 6 tests.
  - ✅ The loader applies the aliases before writing (`pipeline/gbif/aliases.py`), so a GBIF ingest
    cannot split them again (tests 3). `pipeline/merge_duplicates.py` finds catalogue species
    sharing a scientific name and keeps, in order: a curated species, GBIF's accepted key, more
    records, the lower key (tests 4); it runs first in the monthly species-names workflow. Live
    verify: no duplicated name in the catalogue; users cannot merge.
  - ✅ Live (2026-11-21): 0051 applied; 19 pairs merged, each an ACCEPTED and a DOUBTFUL GBIF key,
    the accepted one kept (and the curated dandelion card, which had no records of its own, now
    holds all 97,235). No user had collected either key, so no collection row moved. Catalogue
    10,240 → 10,221 species; no scientific name twice; live verify green.

- **T-374 · Play: the portrait screen is not a required feature** — *Claude · XS · `DONE` · deps: T-348*
  - Google Play warned that `android.hardware.screen.portrait` is required, so phones, tablets,
    Chromebooks and Android XR devices without a portrait screen cannot install the app. Play infers
    it from `orientation: "portrait"`.
  - ✅ `plugins/withOptionalFeatures.js` (Expo config plugin, in app.json) declares
    `android.hardware.screen.portrait`, `android.hardware.camera` and `camera.autofocus` with
    `android:required="false"`. It replaces any entry that marks them required. The app stays
    portrait-locked. The camera is only for a note photo (T-348), which the photo library also
    gives, and the CAMERA permission would otherwise imply it too.
  - ✅ Tests: 3 (the entries, replacing a required one, wired into app.json). `expo config
    --type introspect` shows the three entries in the generated manifest.
  - Director: the next build uploaded to Play should clear the warning (Play Console → the release
    → device catalogue).

- **T-385 · A bird's lookalikes were plants of the same genus name** — *Claude · XS · `DONE` · deps: T-352*
  - Director, 2026-11-21: the twite's "Often confused with" showed the linnet and two toadflaxes.
    Linaria is both a finch genus and a plant genus; the match compared the genus name only.
  - ✅ `sameGenus` (lib/confusedWith.ts) also requires the same group (bird, plant, mollusc …); the
    card and the sighting quiz's lookalikes (T-241) both use it.
  - ✅ Tests: card 1, quiz 1.

- **T-386 · Progress showed five of five on a species only spotted** — *Claude · XS · `DONE` · deps: T-060, T-283*
  - Director, 2026-11-21: every card showed all five progress circles filled. The pills passed the
    Full Game to `isDepthUnlocked`, which opens every level; since T-283 they are labelled progress,
    and the Full Game is not progress.
  - ✅ The pills count play only (spotted 2, caught 3, helped 4, all three 5); the Full Game still
    opens the content it opens (the bird song, T-249). Tests: 2.

- **T-387 · "Often confused with" in the second language** — *Claude · S · `DONE` · deps: T-352*
  - Director, 2026-11-21: with dual display on, the card's title had both languages but the
    lookalikes only the first. The catalogue is read in the app language only.
  - ✅ `useSecondaryNames` reads each lookalike's name in the second language (at most three
    reads, the same `getContentInLocale` the card uses for its own); a failed read leaves that name
    out. `ConfusedWith` shows it under the first name, in its own writing direction, and in the
    accessibility label; never when it repeats the first name or dual display is off.
  - ✅ Tests: hook 2, component 2.

- **T-388 · Card photos cut to a strip** — *Claude · XS · `DONE` · deps: T-227*
  - Director, 2026-11-21: on many cards the photo was not centred on the animal or plant. The hero
    was a fixed 220-point band with `cover`, so a tall or square photo kept only its middle strip.
  - ✅ The frame takes the photo's own shape once it loads (`heroAspect`: width ÷ height, from
    square to 1.8:1; 3:2 before loading). A tall photo shows square, not portrait, so the name and
    mission text stay near the top. Thumbnails (lists, lookalikes) stay square. Tests: 3.
  - Director to check on the phone with the next build (T-141): if a photo still misses its subject,
    the cause is the photo's own framing, which T-381's mistake reports would catch.

- **T-389 · Fish is a group of its own** — *Claude · XS · `DONE` · deps: T-341, T-342*
  - Director, 2026-11-21: the notification groups had no fish. Fish were inside "Everything else"
    with amphibians, reptiles, spiders and snails.
  - ✅ `PREF_GROUPS` adds `fish` (en "Fish", sv "Fiskar"); migration 0053
    (`20261121000003_notif_prefs_fish.sql`) lets the check accept it and, once, adds fish to every
    stored choice that had "Everything else", so nobody stops hearing about fish because of the
    split. Done in SQL, not on each read, which would turn fish back on after the user turned it
    off. The sender files a fish under `fish` from the next Edge Function deploy.
  - ✅ Tests: rules 2, parity (against 0053), Settings 1, real Postgres 1.

- **T-390 · "Show me": one species filter for the whole app** — *Claude · M · `DONE` · deps: T-342, T-389*
  - Director, 2026-11-21: the group filter lived only in the notification settings; This Week and
    the rest should show only the chosen kinds too.
  - ✅ Settings → "Show me" (sv "Visa mig"), always shown, with the six groups (birds, mammals,
    fish, insects, plants, everything else). It applies to This Week (the list, its count, the
    arriving/leaving strips and the seasonal events), the nature calendar and notifications. The
    Almanac is the user's collection and shows everything; badges, the quiz and the name trainer
    are unchanged.
  - ✅ This Week filters before the list is cut to its top rows (`useThisWeek`'s `hidden`), so a
    narrowed list stays full, and says "Showing only Birds, Fish · Change" (Change opens Settings).
    Groups come from the county catalogue; a species it does not know is never hidden.
  - ✅ The choice lives on the phone (`nearby.interests.v1`, in the data export, erased with the
    account). The notification groups follow it: `useInterests` writes it into
    `profiles.notif_prefs` once they are read, and adopts a group choice made in the notification
    settings before this (the group chips left NotifChoices).
  - ✅ Tests: rules 5, store 1, hook 4, Settings 2, This Week 3 + 1 (hook), notification choices 1.

- **T-391 · Machine-translated facts name the species in English** — *Claude · S · `DONE` · deps: T-235*
  - Director, 2026-11-22: the Romanian vendace card said "Coregon-mic" in its title and "vendace"
    in its text (the twite: "Twite … este o pasăre"). Argos copies an English species name it does
    not know, so the text kept the English name while the title has the language's own.
  - ✅ `with_local_name` (pipeline/translate_facts.py) swaps the English common name for the local
    one: whole words, any case, a capital at a sentence start, lower case elsewhere except in
    languages that capitalise nouns (de, lb). New translations get it as they are written;
    `pipeline/fix_translated_names.py` applies it to the facts written before (only
    `wikipedia-translated` rows with both names; a language's own Wikipedia text is never edited)
    and runs monthly after the names are filled in `species-names.yml`, so a name found later
    reaches the text too.
  - Not checked here: whether each local name itself is right (Wikidata's label; Wikimedia was
    rate-limiting this session). A wrong name is a "Report a mistake" case (T-381).
  - ✅ Tests: 5.
  - ✅ Live (2026-11-22): 31,056 translated facts had both names; 1,480 were given the local name.
    The Romanian vendace now reads "cunoscut sub numele de coregon-mic", the twite "Inăriţă cu cioc
    galben (Linaria flavirostris) este o pasăre mică".

- **T-392 · A fish shown cooked** — *Claude · XS · `DONE` · deps: T-202, T-220*
  - Director, 2026-11-22: the vendace card's photo was a plate of fried vendace, the lead image of
    its Wikipedia article (`Finnish_fried_vendace_(Paistetut_muikut).jpg`).
  - ✅ `unfit_photo` (pipeline/build_species_photos.py): a file name naming food (fried, cooked,
    smoked, fillet, dish, recipe, …; whole words, so a radish, a meal moth and a mealybug pass) is a
    miss, from Wikipedia and iNaturalist alike, and the next source is asked. A stored food photo
    is cleared at the start of the next run, so the iNaturalist pass replaces it. Live, it matches
    one photo: the vendace.
  - Left as they are: pinned insect specimens (52 catalogue photos), old botanical plates (44) and
    museum specimens (3), which show the species, often the only free photo there is.
  - ✅ Tests: 2.
  - ✅ Live (2026-11-22): the vendace's fried-fish photo was cleared. iNaturalist had no
    licence-clear photo for it either, so its card shows the fish glyph until a source has one.

- **T-393 · Romanian names from Romanian Wikipedia's own text** — *Claude · S · `DONE` · deps: T-258*
  - Director, 2026-11-22: insects, plants and the rest mostly show no Romanian name. GBIF and
    Wikidata hold few (plants 411 of 2,584, insects 58 of 6,255); where none exists the title keeps
    one name (Director: "if it does not exist, leave it"). Romanian Wikipedia often files a species
    under its Latin name but says the popular one in the first sentence.
  - ✅ `pipeline/names_from_facts.py`: from a Romanian Wikipedia fact (never a machine translation,
    whose "names" are invented), the first name said right after the scientific name ("numită în
    mod obișnuit scoruș de munte", "denumită popular țipirig") or right before it in brackets
    ("Pirul târâtor (Elymus repens)"); empty slots only; nothing guessed when the sentence says it
    otherwise. Monthly in `species-names.yml`, after the Wikidata names.
  - ✅ Tests: 20 (real sentences: 14 names found, 5 left alone, empty input).
  - ✅ Live (2026-11-22): scoruș de munte, țipirig, amiral, Pirul târâtor and the rest are on the
    cards (`species_content.common_name`, ro).

- **T-394 · Swedish names left in machine-translated text** — *Claude · XS · `DONE` · deps: T-391*
  - Seen with T-393: a fact from Swedish Wikipedia goes Swedish → English → target, and the Swedish
    name survives both steps ("Blåsippa, Hepatica nobilis, este o plantă…").
  - ✅ `without_swedish_name` (pipeline/translate_facts.py): in a fact whose source is Swedish
    Wikipedia, the Swedish common name becomes the local one, or, with none, the scientific name
    said once ("Hepatica nobilis este o plantă…"). Names under four letters are left alone ("ek",
    oak, is a word elsewhere). New translations get it as they are written; the monthly
    `fix_translated_names.py` pass applies it to the facts written before.
  - ✅ Tests: 3.
  - ✅ Live (2026-11-22), first run: the hepatica's Romanian fact still said "Blåsippa". It was
    translated from Swedish but carries the English article's link (the source link follows the
    English fact, added later). The pass now also takes a Swedish name with å, ä or ö in any
    translated fact; without those letters, only in facts linked to Swedish Wikipedia. Test: 1.
  - ✅ Live (2026-11-22), second run: the hepatica reads "Hepatica nobilis este o plantă care
    creşte…". 181 Romanian translated facts still hold å/ä/ö: mostly place and author names
    (Öland, Skåne, Småland, Schäffer, Göran), which are right, and a few Swedish names the model
    mangled ("Daggbjörnberär", "gökbin"), which no longer match a stored name and are left.

- **T-395 · The Store says so when it has no products yet** — *Claude · XS · `DONE` · deps: T-085*
  - Director, 2026-11-22: Play's "Monetize with Play" (in-app products) opens only once the app is
    in production. Until the products exist the SDK answers with none, and the Store showed an
    empty page with only the reassurances.
  - ✅ An empty product list shows "Purchases aren't available in this version of the app yet"
    (sv too), as a build without the SDK already did; a failed read keeps its own error line. The
    products are read by their Play ids at run time, so once they exist no new build is needed.
  - ✅ Tests: 2.

- **T-396 · Facts translated from Swedish though English now exists** — *Claude · S · `DONE` · deps: T-235, T-259, T-276*
  - Director, 2026-11-25: the duck mussel's Romanian text read "Șoarecele obişnuit al femeilor
    (Anodonta Anatina) este cea mai folosită artă a șoarecilor mari din Suedia". It was Swedish
    Wikipedia ("Vanlig dammussla … Sveriges vanligaste stormusselart") through Swedish → English →
    Romanian: *mussla* became a mouse, *dam* ladies, *art* (species) art. When the facts were
    translated (T-235) the English fact did not exist yet; it came with T-259, and the source-link
    backfill (T-276) then credited the translation to the English article, which says something else.
  - ✅ `pipeline/retranslate_from_english.py`: a translation is from Swedish when it holds what
    survives translation (Latin family names such as Unionidae, numbers) that only the Swedish fact
    has, or none of what only the English fact has. Those rows are cleared, and the same
    `translate-facts.yml` job then translates them from English in one step, with the right link.
    A row cleared by mistake is only translated again from English. Romanian estimate: about 13%
    of the translations that have an English fact.
  - Unchanged: a species with no English fact still goes Swedish → English → target; its card
    already says "Machine-translated", and its link is the Swedish article.
  - ✅ Tests: 4 + 1.
  - ✅ Live (2026-11-25): the duck mussel reads "Midia de rață (Anodonta anatina) este o specie de
    midii de apă dulce din familia Unionidae", linked to the English article. Latin-script
    languages were left with no empty facts. Arabic was not: its script transliterates
    "Unionidae", so the rule cleared 2,577 of 5,147 Arabic translations; 2,547 facts were written
    again and 442 Arabic facts with an English source were left empty (Argos returned nothing
    usable). In a non-Latin script (ar, fa, ps, ckb, ru, uk, bg, sr, el, th, am, ti) only what the
    Swedish fact alone has now counts, and the Arabic job is run again to fill the gap.
  - ✅ Where the English fact gives nothing usable, the Swedish one is translated instead
    (`translate_with_fallback`), with the matching link, so no clearing can leave a card without a
    second-language fact it had. Test: 1.
  - ✅ Live (2026-11-25), second run: Arabic facts left empty with an English source went from 442
    to 124; for those the offline model gives nothing usable from the English or the Swedish fact,
    and the card shows the first language only. Every other language checked (fa, ru, uk, bg, el,
    th, ro) has none; Turkish one.

- **T-397 · Version 1.0.0 for production** — *Claude · XS · `DONE` · deps: —*
  - Director, 2026-11-27: the production release shows 1.0.0. `app.json` and `package.json` go from
    0.1.0 to 1.0.0; the version code stays EAS-managed (`appVersionSource: remote`,
    `autoIncrement` in the production profile), so only the next build is needed.

- **T-398 · New Swedish store graphics** — *Claude · S · `DONE` · deps: T-226*
  - Director, 2026-11-27: update the Play graphics, Swedish images only.
  - ✅ The screenshot walk (`scripts/store-assets/screenshots.js`) now shows what v1 has: This Week
    with its photo strips (it waits for every image; the strips were empty), a card with the
    protected mark (it waits for the county catalogue, which carries the level), a card in Swedish
    and Arabic, "Visa mig", the nature calendar and the counties. The empty Store and the map-less
    catch screen are out. Shots are 1:2 (360×720 at 3×), Play's tallest, so a card's title and
    both texts fit.
  - ✅ `scripts/store-assets/frames.js` puts each on the feature graphic's green under a Swedish
    caption, at 1080×1920: "Se vad som är aktivt i ditt län den här säsongen", "Fridlysta arter –
    och hur du skyddar dem", "Artkort på svenska och på ditt eget språk", "Visa bara det du gillar:
    fåglar, fiskar, växter …", "Naturens kalender, månad för månad", "Utforska alla 21 län".
  - ✅ The feature graphic and both store descriptions said "över 8 000 / over 8,000" species; now
    10 000 / 10,000.
  - ✅ Tests: 2 (each caption has its shot; no "just nu").

- **T-399 · Ask settled users for a Play rating** — *Claude · S · `DONE` · deps: T-085*
  - Director, 2026-12-02: a reminder to rate the app, inside the app.
  - ✅ `lib/reviewPrompt.ts`: Nearby asks only a settled user: installed a week, opened on 5
    separate days, 3 species collected; again only after 120 days, and at most 3 times ever. Play's
    own sheet (`expo-store-review`, the official Expo wrapper of Play's In-App Review API; the only
    way to show it) decides whether it really appears and never says whether the user rated.
  - ✅ It is asked from This Week only, 1.5 s after the screen settles, at most once per run, and
    never for the under-13 path (invariant 4: collect, catch success and help stay clean).
  - ✅ The counters live on the phone (`nearby.reviewPrompt.v1`): erased with the account and
    listed in the data export. Nothing is sent anywhere.
  - ✅ Settings › "Gillar du Nearby?" › "Betygsätt Nearby på Google Play" opens the app's Play page
    any time (Android, not the under-13 path).
  - Needs a new native build (a new native module). Tests: 26.
- **T-400 · New advisories in the build tools** — *Claude · XS · `DONE` · deps: T-109*
  - Advisories published after 2026-11-27 failed the audit gate: cross-spawn (critical, Windows
    only), ws, brace-expansion, js-yaml and zod, all in build and test tooling (eslint, Metro, Jest,
    the Expo CLI), none in the app bundle.
  - ✅ `npm audit fix` (patch releases within the existing ranges: Expo 57.0.34, typescript-eslint
    8.74, cross-spawn 7.1.2, ws 7.5.14) and an override `ws@8` → 8.23.1, where npm's fix stopped.
    The Expo CLI's tunnel now pulls in `2g` (a logging library by an Expo maintainer).
  - ✅ Audit gate clean; verify and the pipeline tests green.

- **T-401 · Tell users when a new version is on Google Play** — *Claude · S · `DONE` · deps: T-399*
  - Director, 2026-12-02: an automatic reminder to update the app.
  - ✅ When the app starts, it asks Google Play's in-app update service whether a newer build is
    live: nothing to publish or keep in step on our side. A banner says "En ny version av Nearby
    finns." with "Uppdatera" and "Inte nu".
  - ✅ "Uppdatera" starts Play's full-screen update (IMMEDIATE): Play downloads, installs and
    restarts only once the user agrees. Play's flexible flow is not used because the wrapper
    restarts the app by itself when the download ends, which could cut into a catch. If Play
    cannot start the update, Nearby's Play page opens.
  - ✅ "Inte nu" hides that version for good (`nearby.updateDismissed.v1`, erased with the account,
    in the data export); a newer version shows again. Android only; nothing for sideloaded or
    development builds, which Play does not know.
  - New dependency: `expo-in-app-updates` 0.12.0, pinned (MIT, a thin Expo module over Google's
    Play Core app-update 2.1.0). 0.13 needs Expo SDK 58; move to it with the SDK upgrade. Its
    build hooks and Kotlin APIs were checked against SDK 57, but CI builds only the JS bundle,
    so the first EAS build is the real native check.
  - Director: in-app updates only work for an install from Play. Test with Play's internal app
    sharing or the testing track: install a build, upload a higher one, open the app.
  - Tests: 15.

- **T-402 · Social media graphics, at public addresses** — *Claude · XS · `DONE` · deps: T-398*
  - Director, 2026-12-02: graphics for Facebook (a group post, the Nearby page) and Instagram, in
    Swedish, reachable by a public link so Metricool can publish them.
  - ✅ `docs/launch/social/`: feed 4:5 "Vad är aktivt i naturen nära dig den här säsongen?",
    feed 4:5 "Svensk natur, på ditt eget språk" (Arabic, Persian, Ukrainian, Romanian, English
    lines), story 9:16 "Fridlysta arter i ditt län", a 1:1 group post, the page cover (1640×924)
    and profile picture (720×720). Built from the real store screenshots and the app's greens;
    honest copy ("aktiva … den här säsongen"), no "just nu". The repository is public, so each
    file's raw.githubusercontent.com address is the link Metricool fetches.
  - Director: have a native speaker check the Arabic, Persian and Ukrainian lines before paid use.

- **T-403 · Credit SLU's Species Observation System, as SLU asked** — *Claude · XS · `DONE` · deps: T-276*
  - SLU Artdatabanken (email to the Director, 2026-12-04): apps using its open observation data
    must state the source, "Species Observation System / SLU Artdatabanken", and that SLU is not
    involved. Nearby reads it through GBIF: Artportalen is about 71% of the Swedish records.
  - ✅ Settings › data sources: the main datasets (Artportalen, the Bird Ringing Centre, the National
    Forest Inventory, eBird), the data source line, and that Nearby has no formal collaboration
    with SLU and SLU does not support the app or its business model (sv, en).
  - ✅ DATA-SOURCING-LICENSING.md records the request and the rule never to suggest SLU endorsement.
  - Tests: 1.

- **T-404 · Token economy rule in CLAUDE.md** — *Claude · XS · `DONE` · deps: —*
  - ✅ Director, 2026-12-04: optional extras only after asking; short answers. Added to CLAUDE.md.

- **T-405 · Publish a Terms of Service** — *Claude · S · `DONE` · deps: T-095*
  - ✅ Director, 2026-12-08: the app had no ToS. docs/legal/TERMS-OF-SERVICE.md (account, Full
    Game and Family via Google Play, outdoor safety and allemansrätten, content accuracy, Swedish
    law and ARN), built by pipeline/legal_site.py to https://nytta-ai.se/nearby/terms/.
  - Director: have it legally reviewed; any change is republished at the same URL.
  - Tests: 1 updated, placeholder check extended to the new source.

- **T-406 · "Keep notifications coming" tip (Android app hibernation)** — *Claude · S · `DONE` · deps: T-401*
  - ✅ Director, 2026-12-09: Android pauses unused apps ("Manage app if unused") and their
    notifications stop. A one-time card at the top of This Week (Android, notifications on, not the
    under-13 path) shows the setting switched off (assets/tips/manage-app-if-unused.png), opens the
    app's settings page, and closes for good either way. Flag `nearby.hibernationTipDismissed.v1`:
    erased with the account, listed in the data export.
  - Director: reaches users with the next production build.
  - Tests: 7 new (rule, store, hook, card).

- **T-407 · Close the glob / minimatch advisories** — *Claude · XS · `DONE` · deps: T-400*
  - ✅ Director, 2026-12-09: GitHub flagged glob ≤14.0.5 and minimatch ≤11.0.9 (build-time, via
    @expo/config, @expo/fingerprint, @sentry/bundler-plugins). Overrides pin glob 13–14 → 14.0.7 and
    minimatch 10–11 → 11.0.12; `expo config` still resolves.
  - Left open: glob 7.2.3 (moderate, Jest only, no 7.x fix; goes with a Jest major) and image-size
    (high, already accepted in audit-accepted.json until an Expo SDK upgrade).

> **Maintenance automation (v2, Director 2026-11-21).** Two kinds of automation. **GitHub Actions**
> do the fixed, repeatable checks and open an issue labelled `automation` when something needs
> attention (T-375 to T-377, T-379, T-380, T-383). **Claude scheduled tasks** (a fresh Claude Code
> session per run on the Director's Claude plan, with an email when the run ends) do the work that
> needs judgment: fixing those issues, updating dependencies, correcting content (T-378, T-381,
> T-382). Every run that changes the phone app ends in a "Play release needed" email (T-383).
> Rules for the scheduled tasks: they follow CLAUDE.md (one task per push, gate green, task plan
> updated), never touch secrets or store settings, and never publish to Google Play; anything
> outside these rules becomes an issue for the Director. Cost: Actions stay inside the free
> minutes; scheduled tasks use the Claude plan's usage, not a new bill.

- **T-375 · A legal change opens an issue** — *Claude · S · `DEFERRED` (v2, Director 2026-11-21) · deps: T-336, T-337*
  - The monthly invasive and protected steps rewrite the marks silently. Before writing, compare
    with what is stored and open an `automation` issue (or comment on the open one) when: the
    ordinance's "Ändrad: t.o.m. SFS" changes; a catalogue species gains, loses or changes a mark or
    level; the Union list's size changes; the Red List step changes a category.
  - Done when an unchanged month opens nothing, a change names the species and old → new level,
    and a refused write (layout changed, short answer) opens an issue too. Tests on the diff.
    T-382 picks these up.

- **T-376 · New species get their facts without a manual run** — *Claude · S · `DEFERRED` (v2, Director 2026-11-21) · deps: T-259*
  - `backfill-facts.yml` runs only by hand. Chain it after the data pipeline (workflow_run, like
    `translate-facts.yml`), with translation after the backfill, so newly admitted species ship
    with a fact and every language.
  - Done when a pipeline run ends with no catalogue species missing an English or Swedish fact that
    Wikipedia has, and the order is pipeline → backfill → translate. Free tiers only.

- **T-377 · End-to-end flows on a schedule** — *Claude · XS · `DEFERRED` (v2, Director 2026-11-21) · deps: T-367*
  - Run `e2e.yml` weekly and after every automated push that changes the app, not only by hand.
  - Done when a red run opens an `automation` issue with the failing flow and its screenshot, and
    the schedule stays inside the free Actions minutes (one run is about 25 minutes).

- **T-378 · Claude scheduled task: dependency updates** — *Claude · S · `DEFERRED` (v2, Director 2026-11-21) · deps: T-377, T-383*
  - Weekly scheduled task (fresh session, email on). It reads the open Dependabot pull requests,
    `npm outdated`, `pip list --outdated` and the audit gate, applies patch and minor updates and
    every security fix, runs `npm run verify`, the Python checks and the e2e workflow, pushes one
    task per push, and closes the Dependabot PRs it covered. Major updates, a new Expo SDK and
    React Native become an issue with an upgrade plan (T-379 covers the deadlines).
  - Done when a quiet week pushes nothing and the email says so, a green update lands with its
    task entry, and a red one is reverted locally and reported instead of pushed.

- **T-379 · Upgrade deadlines open an issue** — *Claude · XS · `DEFERRED` (v2, Director 2026-11-21) · deps: —*
  - A monthly Action: Google Play's target-API deadline (each August) within 60 days while the
    app's `targetSdkVersion` is behind; a new Expo SDK released; an entry in `audit-accepted.json`
    whose reason no longer holds because a fix exists.
  - Done when each condition opens one `automation` issue, once. T-382 does the upgrade work; the
    Director builds and publishes.

- **T-380 · The privacy policy publishes itself** — *Claude · S · `DEFERRED` (v2, Director 2026-11-21) · deps: T-095*
  - `pipeline/legal_site.py` builds https://nytta-ai.se/nearby/privacy/ from
    `docs/legal/PRIVACY-POLICY.md`, by hand. Run it on every push that changes the file (T-281's
    paragraph is waiting for this now), and open an issue when the published page differs.
  - Done when a change to the file is live without a manual step. Needs the Director to give the
    site's deploy credentials to GitHub as a secret.

- **T-381 · Claude scheduled task: mistake reports** — *Claude · S · `DEFERRED` (v2, Director 2026-11-21) · deps: T-293*
  - Weekly scheduled task (fresh session, email on). It reads the week's "Report a mistake" rows,
    checks each against the sources (GBIF, Wikipedia, Wikidata), fixes the content it can verify (a
    wrong name, a mismatched photo, a season) through the pipeline's own tables, and records what
    it did per report. What it cannot verify goes in the email with the species and the report.
  - Done when a quiet week sends a one-line email, fixes are server-side (no Play release), and the
    email and repo hold no user ids.

- **T-382 · Claude scheduled task: the maintainer** — *Claude · M · `DEFERRED` (v2, Director 2026-11-21) · deps: T-375, T-377, T-379, T-383*
  - Weekly scheduled task (fresh session, email on), plus one fired at once when an `automation`
    issue opens. It reads the open `automation` issues and a red CI run on `main`, fixes what is in
    scope (a source that changed layout, a failing test or flow, a legal-list change the parser
    handles, an SDK upgrade), comments on and closes the issue, and leaves the rest open with a
    diagnosis. Never: secrets, store settings, payments, deleting user data, legal wording beyond
    what the source says.
  - Done when the email lists each issue as fixed (with the commit), left open (with why), or needs
    the Director (with the exact step), and states whether a Play release is needed (T-383).

- **T-383 · An email when Google Play needs a release** — *Claude · S · `DEFERRED` (v2, Director 2026-11-21) · deps: —*
  - The rule: a change to the phone app (App.tsx, `components/`, the app's `lib/`, `assets/`,
    `app.json`, `plugins/`, an app dependency) needs a Play release; data, the pipeline, migrations,
    Edge Functions and docs do not. An Action on every push to `main` applies it and keeps one open
    issue, "Play release needed", listing the commits since the last release tag; GitHub emails the
    Director when it opens or grows. Tagging a release (`release-<versionCode>`) closes it. The
    scheduled tasks' own emails say "Play release needed: yes/no" in their first line.
  - Done when a server-only push leaves the issue alone, an app push opens or updates it, and a
    test fixes the path rule.

- **T-384 · Over-the-air updates for JavaScript-only changes** — *Claude + Director · M · `DEFERRED` (v2, Director 2026-11-21) · deps: T-383*
  - Most automated fixes touch only JavaScript. With EAS Update (`expo-updates`), those reach phones
    without a Play release; native changes (a new module, a permission, the SDK) still need one, and
    T-383 then says "Play release needed" only for those.
  - Director decides first: EAS Update's free tier has a monthly-active-user limit (cost flag
    beyond it, invariant #7), and Play's policy allows updating JavaScript this way only when it does
    not change the app's purpose. Done when an update reaches the test phone and a native change
    still raises the release email.

- **T-279 · Content for the species the facet cap had hidden** — *Claude · M · `DONE` · deps: T-268*
  - ~2,000 species entered the catalogue when T-268 paged past GBIF's facet cap. They need what
    every catalogue species has before testers see them: content rows in every locale (fact,
    season, give, protect), names (GBIF + Wikidata), photo and thumbnail, translated facts, and
    bird song where a bird is new.
  - Done when every `in_catalogue` species has a content row in every locale, and the share with a
    photo and a Swedish name is reported against the previous catalogue's.
  - ✅ Data pipeline `content_scope=missing` (`build_content.py --missing`): content only for
    catalogue species with no content row, so the run fits in six hours. Then: names (GBIF +
    Wikidata), photos and thumbnails, translated facts, bird song.
  - ✅ **Live counts, 2026-11-19** (after Species photos, Translate facts and Species names finished):
    10,240 catalogue species; **0** without content, **0** missing a Swedish or an Arabic row
    (spot-checked locales); **0** unsourced facts. Photo: 7,579 (**74 %**), up from 70 % of the
    6,824-species catalogue (T-119 record above). Swedish name: 7,208 (**70 %**); any name at all:
    8,988 (88 %); English fact: 7,201 (70 %). No Swedish-name share was recorded for the earlier
    catalogue, so that one has no baseline. 1,252 species have no common name in any language:
    they show their scientific name, as designed (T-234).
- **T-269 · Account deletion erases the device** — *Claude · S · `DONE` · deps: T-093 · review B-05, B-12, B-52 (device part)*
  - The collection cache and outbox, language choices, cached catch spots and in-memory state are
    cleared; RevenueCat and PostHog identities are reset.
  - A test lists every `nearby.*` storage key and fails when a new one is not erased.
  - A user with no server account can still wipe the phone.
  - ✅ `lib/deviceErase.ts` removes every AsyncStorage key under `nearby.` and `sb-` (the
    Supabase session); `__tests__/storageKeys.test.js` fails if a storage-key constant is declared
    under any other prefix. `App.eraseDevice()` also clears the collection (new
    `OfflineCollectionStore.clear`, `useCollection.reset`), the entitlements
    (`useEntitlements.reset`), the offline pack and the PostHog identity
    (`resetAnalyticsIdentity`), and resets the view county, tab, consent, age lock, language
    override and second language in memory.
  - ✅ With no backend configured or no signed-in account, "Delete permanently" wipes the phone and
    returns to onboarding. A server failure still shows the retryable error and keeps everything.
  - ✅ Tests: App-level (a second spotted species and the Swedish choice are gone; re-onboarding
    starts with only the new starter), store clear, hook reset, PostHog reset, key prefixes.
  - RevenueCat log-out on deletion belongs with the identity fix (T-271, B-21); the processors'
    retention statement in the privacy policy is B-52's server part (Stage 2).
- **T-270 · `session_start` reaches analytics** — *Claude · XS · `DONE` · deps: T-035 · review B-06*
  - Sent once stored consent has loaded and on every return to the foreground (30-minute session
    window), never before consent.
  - An App-level test with stored consent asserts delivery.
  - ✅ `components/useSessionStart.ts`: sent when stored consent has loaded and allows
    analytics, and on a return to the foreground more than 30 minutes after the last one
    (`SESSION_GAP_MS`); never without consent. `this_week_opened` waits for the stored consent
    too. Tests: the hook (3) and `AppSession.test.tsx`, which goes through the real consent gate
    and PostHog tracker (red on the old code: 0 sessions).
- **T-271 · Sign in with a linked email** — *Claude · M · `DONE` (Director: Magic Link email template, LAUNCH-CHECKLIST Step 9b) · deps: T-133, T-274 · review B-07, B-21*
  - "I already have an account": email → one-time code → the anonymous session is replaced, the
    collection is pulled, and RevenueCat is logged in under the restored id.
  - Closes T-133 and the cross-device half of T-086.
  - ✅ `lib/accountSignIn.ts` (`signInWithOtp` with `shouldCreateUser: false`, `verifyOtp`;
    a malformed code is refused locally, a wrong one leaves the session) and `components/SignIn`
    (email → code). Entry: "I already have an account" on the welcome screen and in Settings. On
    success the phone clears its collection, pulls the account's (T-274's merge) and re-reads the
    entitlements.
  - ✅ B-21: `RevenueCatPurchaseGateway` calls `logIn(newId)` before a purchase or restore whenever
    the Supabase user differs from the one it acts for. Tests: 6 sign-in core, 2 screen, 2
    purchases.
- **T-272 · Location consent that means what it says** — *Claude · S · `DONE` · deps: T-088, T-090 · review B-08, B-09, B-19*
  - Granting location in onboarding sets the consent; the Settings switch asks the OS when turned
    on and stops every location read when turned off.
  - A user in preview mode can set their home county later, from This Week and from Settings; the
    catch screen can ask for the permission.
  - Preview mode is look-only, as its comment says, or the Director records that it is not.
  - ✅ Built in cebfeaa (2026-11-18; CI fix 2ad1ade); this entry was not updated then (found
    2026-11-21). Onboarding's grant is the consent; the Settings switch asks the OS when turned on
    and finds the home county; every location read outside onboarding goes through the consent
    (`lib/locationAccess.ts`); the preview banner, a Settings row and the catch screen's GPS-off
    state lead to the permission and the home county; preview mode is look-only.
- **T-273 · Catch tip and pledge confirmation for every species** — *Claude · XS · `DONE` · deps: T-059 · review B-10*
  - Both screens take their text from the species repository, not the bundled 54.
  - ✅ `ProtectTip` and `PledgeConfirm` take the content the card loaded (`content` prop; App
    passes it when it belongs to the same species); the bundled lookup stays the fallback. Tests
    render both with a `gbif:` species and assert its protect and give text.
- **T-274 · Collection sync: pull, don't block, say so** — *Claude · S · `DONE` · deps: T-165 · review B-11, B-13, I-08*
  - Sync merges the server copy even when the outbox is empty.
  - A permanently rejected write is dropped and logged instead of blocking the queue.
  - A catch the server refuses is explained to the user and counted (`catch_refused`).
  - ✅ `drain()` merges the server copy even with an empty outbox; a failed read keeps local
    records. `RejectedWriteError` (SQLSTATE classes 22/23/42 from the upsert) drops the write with
    a warning instead of blocking the queue. A refused catch is reported once
    (`takeRefusedCatches` → `useCollection.refusedCatches`); the App names the species in the
    out-of-catches sheet ("{name} could not be saved"), never on the catch screens, and tracks
    `catch_refused` once (listed in DASHBOARDS.md). Tests: 4 store, 1 sheet.
- **T-275 · No Kronoberg stand-ins outside Kronoberg; county data cached on the phone** — *Claude · M · `DONE` (migration 0035 applied with this push) · deps: T-057, T-207 · review B-14, B-15, B-16, B-17, B-20*
  - A failed county read shows the last saved county data or an error with retry, never the
    bundled Kronoberg list under another county's name.
  - The onboarding first sighting and the seasonal events come from the user's county.
  - Catalogue, presence and catch spots are cached per county and refreshed when the server's
    data version changes, not on every launch.
  - ✅ B-14: the bundled set answers `regionPresence`/`regionCatalogue` for `SWE.9_1` only; any
    other county's failed read is an error (offline pack included).
  - ✅ B-20: `CachingSpeciesRepository` (lib/countyCache.ts, files in the cache directory) keeps
    each county's presence and catalogue per language with the server's data version; one
    version request per session; offline it serves what is saved. `public.data_version()` and a
    statement trigger on species, presence, content, media and regions (migration 0035, tested
    in a real Postgres). Measured: ~330 KB compressed per county per launch before (TSD §4).
    Catch spots younger than 30 days are not downloaded again. Account deletion clears the cache.
  - ✅ B-15: This Week has explicit `preview` / `loading` / `error` / `ready` states; the bundled
    list only in preview, a spinner while loading, and a message with "Try again" on failure. The
    Almanac has the same error state.
  - ✅ B-16: the onboarding first sighting is the county's most recorded species this month with a
    photo and a name (`pickCountyStarter`), bundled only in preview or after 3 s.
  - ✅ B-17: each seasonal event names its counties; `activeEvents(county, date)`; Norrbotten in
    November has no first frost. Tests: 25 across the pieces.
  - Still a network read on each launch: `describeSpecies` for the ~50 This Week rows shown (small).
- **T-276 · Credit Wikipedia text on the card** — *Claude · S · `DONE` (2026-11-19) · deps: T-179 · review B-59*
  - ✅ Live, 2026-11-19: migration 0034 applied; after the backfill (and the T-288 repair of the
    rows a stale file had overwritten) **0** catalogue facts lack their source (`species_id like
    'gbif:%'`, non-empty fact, null `fact_source_url`); the curated 54 keep their own text with no
    Wikipedia credit, by design. `db-migrate` verify mode passed every live check, including
    "every catalogue fact has its Wikipedia source".
  - Species facts are Wikipedia text (CC BY-SA 4.0) and machine translations of it, shown with no
    source, licence or link anywhere in the app.
  - `species_content` records each fact's article URL and whether it was machine-translated;
    the content loader, the backfill and `translate_facts.py` fill them.
  - Under every fact the card shows "Text: Wikipedia · CC BY-SA 4.0" (or "Machine-translated from
    Wikipedia · CC BY-SA 4.0") linking to the article; a test fails if a fact renders without it.
  - Settings → Data attribution lists Wikipedia, Wikidata, iNaturalist and Natural Earth beside
    GBIF and OpenStreetMap; DATA-SOURCING-LICENSING.md gains a "Wikipedia text" section.
  - ✅ Migration `20261118000001_fact_sources.sql` (`fact_source_url`, `fact_origin`, and a check
    that a source only describes a fact that is there). `WikimediaClient.fetch_sourced_extracts`
    returns each fact with the article it resolved to; the content loader, `backfill_facts`,
    `resolve_synonyms` and `translate_facts` (origin `wikipedia-translated`, linked to the source
    fact's article) write them. `backfill_fact_sources.py` (Backfill facts workflow) sources the
    rows written before: own-edition article → `wikipedia`; English/Swedish without one → the
    synonym's search link; other languages without one → translated from the English article.
  - ✅ `FactCredit` on the card (and for the second-language fact); Settings lists Wikipedia,
    Wikidata, photos (Commons/iNaturalist) and Natural Earth; licensing doc §7–8; `verify.py`
    "every catalogue fact has its Wikipedia source". Tests: 8 pipeline, 3 card.
- **T-277 · Minigames that can be won, measured where the finger is** — *Claude + Director · S · `IN-PROGRESS` (code done; waiting for the Director's phone test) · deps: T-069, T-071, T-073 · review B-60, B-62*
  - No minigame counts time or input before the player's first touch ("Tap to start").
  - The insect game counts breaks only after the first touch; tolerance and allowed breaks are
    set from a phone test (starting point 44 px and 25 breaks), and the target is drawn above
    the finger.
  - Every child of the insect and plant stages has `pointerEvents="none"`, so touch positions
    are relative to the stage (test).
  - Director: a first-time player wins the insect game in at least 3 of 5 attempts on a
    mid-range Android phone; the result is recorded here.
  - ✅ `CatchMinigame` shows the game's instruction with "Tap to start"; the game and its clock
    mount only after the tap. Trace's clock starts at the first touch on the stage and records
    nothing before it; `DEFAULT_TRACE` is 44 px / 25 breaks (15% of samples); the point to follow
    is a ring and the butterfly is drawn 40 px above it. Every child of the Trace and Frame stages
    has `pointerEvents="none"`. Tests: start gate, first-touch clock, stage children, defaults.
  - Director: play the insect game 5 times on a mid-range Android phone (new build) and record
    the wins here; Claude retunes the two constants if fewer than 3.

## Estimation note
Sizes here are T-shirt. For per-task story-point estimates, the `sa-toolkit` `/task-estimate`
command can be run against this list.
