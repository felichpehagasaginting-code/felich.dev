# Project context (isi per project; AI wajib baca)
Tujuan: Personal portfolio website (felich.dev) dengan blog/projects MDX, guestbook & contact form (Firebase), visitor tracking, i18n (en, id, zh, de), 3 tema (noir, vanilla, violet), animasi (Framer Motion, GSAP, Three.js), dan PWA.
Stack dan versi: Next.js ^16.2.4 (App Router, --webpack), React ^19.2.5, TypeScript, Tailwind CSS ^3.4.19, Zustand ^5.0.12, Firebase ^12.12.1, Upstash Redis/Ratelimit, Sanity (next-sanity ^12.3.0), Vitest, Playwright.
Command: install=npm install | dev=npm run dev | lint=npm run lint | typecheck=npm run type-check | test=npm run test:unit && npm run test:e2e | build=npm run build
Struktur folder penting:
- `app/` — Next.js App Router pages, API routes (`app/api/og/`), layout, `i18n.ts`, `globals.css`
- `components/` — React components (client by default, heavy components wrapped in `LazySection` / `dynamic()`)
- `lib/` — Firebase (`lib/firebase.ts`, `lib/firebase-admin.ts`), rate limiter (`lib/rate-limit.ts`), telemetry (`lib/telemetry.ts`), canonical profile (`lib/site-profile.ts`), API utils (`lib/api-utils.ts`), Zustand store (`lib/store.ts`), SEO helpers, hooks, Sanity client
- `content/blog/`, `content/projects/` — MDX content files
- `tests/` — Vitest unit tests & Playwright E2E tests (`tests/e2e/`)
- `data/contacts.json` & `data/profile.json` — canonical contact & profile facts (`lib/site-profile.ts`)
- `data/locales/{en,id,zh,de}.json` — 4-language i18n translations (128 keys)
- `public/cv-felich.pdf` — CV PDF file served at `/cv-felich.pdf`
- `scripts/check.py` — pre-commit quality gate (secret scan + lint + typecheck + unit tests)
- `docs/templates/` — `SPEC.md` & `TASK.md` templates (dari felich-dev-kit)
Keputusan penting (dan alasannya):
- `--webpack` dipertahankan di `dev` dan `build` (bukan Turbopack default Next 16)
- `.npmrc` pakai `legacy-peer-deps=true` — selalu gunakan `npm install`, bukan `npm ci`
- `npm run type-check` (`tsc --noEmit`) terpisah dari `next build` dan menjadi CI gate
- Firebase di-lazy-load di client (`lib/firebase.ts`), tidak diimport server-side
- Urutan verifikasi CI: `lint -> type-check -> test:unit -> test:e2e`
Jangan disentuh:
- `.env` dan file secrets
- `firestore.rules`, `firestore.indexes.json`, `database.rules.json` tanpa konfirmasi eksplisit
- Konfigurasi `tests/e2e/visual.spec.ts` deterministik (`clock.install`, `reducedMotion`, `mulberry32`) tanpa alasan jelas
