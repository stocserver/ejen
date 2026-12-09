# e-jen.com Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild e-jen.com as a premium, trilingual (EN / VI / 繁中) site that presents EJEN as a spirits and food brand agent in Vietnam, featuring SPEY.

**Architecture:** Keep the Next.js 15 Pages Router app. Pages Router built-in `i18n` routing handles the languages: `en` has no prefix, the others use `/vi` and `/zh-TW`. All UI copy lives in three typed dictionary files whose keys must match. Brand and office data live in typed TS data files. A shared `Layout` (header, footer, age gate) wraps every page through `_app`. Four pages: home, brands, about, contact.

**Tech Stack:** Next.js 15.4 (Pages Router, `output: "standalone"`), React 19, Tailwind CSS v4 (`@theme` tokens), `next/font/google`, Node 24 `node:test` for HTTP smoke tests.

**Spec:** `docs/superpowers/specs/2026-12-09-ejen-redesign-design.md`

## Global Constraints

These apply to every task:

- **Locales:** exactly `en`, `vi`, `zh-TW`. Set `defaultLocale: "en"` and `localeDetection: true`.
- **Canonical domain:** `https://e-jen.com` everywhere. The strings `ejen.com` (without the hyphen) and "North America" must not appear in any page.
- **Brands:** SPEY is the only brand. Do not invent brand history, product lists, awards or prices.
- **Alcohol copy:** informational, not promotional. No "best", "limited offer" or similar.
- **Markets:** name no export countries. Use only the generic wording: domestic sales to trade and food-service customers in Vietnam, plus export services.
- **Company data:** reuse the current site's names, phones, emails and addresses, with names in English.
- **Images:** every `public/images/*-category.jpg` must be ≤ 1920px wide and ≤ 300 KB.
- **Keep untouched:** `/api/health`, the Dockerfile `HEALTHCHECK`, and `output: "standalone"`. The site needs no environment variables.
- **Colors:**
  - Brand red is `#d03234`, sampled from `public/images/logo.png`. Use it as an accent only.
  - No blue, green, purple or orange gradients.
- **Fonts:**
  - Every font must render Vietnamese diacritics.
  - Chinese uses system CJK fonts. Do not load a CJK web font.
- **Workflow:**
  - Work on branch `redesign`. Coolify deploys only `main`.
  - The user approved merging to `main` and deploying once Task 6's verification passes.

## Review Focus

These five cases are most likely to bite visitors, yet no single page test covers them:

1. **Switching language on a deep page.**
   - Expected: on `/vi/brands`, choosing 中文 lands on `/zh-TW/brands`, not the home page. The choice survives a later visit to `/` (`NEXT_LOCALE` cookie) instead of bouncing back to the browser language.
   - Test: the switcher-href test in Task 2. The cookie is checked manually in Task 6.
2. **Long Vietnamese and Chinese strings at 375px.**
   - Expected: the header and buttons wrap or collapse rather than overflow.
   - Test: the screenshot check in Task 6.
3. **The age gate.**
   - Expected: returning visitors never see it flash. "No" shows the refusal and never the site. With JS disabled the server-rendered content stays in the HTML.
   - Test: the "SSR content present" assertions in Tasks 3–5, plus the manual check in Task 6.
4. **Non-ASCII inquiry `mailto:`.**
   - Expected: Vietnamese and Chinese subjects are percent-encoded, so mail apps open them intact.
   - Test: Task 5.
5. **Old bookmarked URLs, including locale-prefixed ones.**
   - Expected: `/vi/blog/<slug>` and `/zh-TW/products` 301 to the matching new page in the same language.
   - Test: Task 1.

---

## File Map

| File | Responsibility |
|---|---|
| `next.config.ts` | i18n config and 301 redirects |
| `scripts/smoke.test.mjs` | HTTP smoke tests against a running production server (`BASE_URL`, default `http://localhost:3100`) |
| `src/i18n/index.ts` | locale types, `localePath`, `useLocale`, `useT`, `getDictionary`, `SITE_URL` |
| `src/i18n/dictionaries/{en,vi,zh-TW}.ts` | all UI copy. `en.ts` defines `Dictionary` |
| `src/data/brands.ts` | brand records (SPEY) |
| `src/data/offices.ts` | Vietnam and Taiwan office records |
| `src/lib/contact.ts` | `inquiryMailto(locale)` |
| `src/components/{Layout,Header,LanguageSwitcher,Footer,AgeGate,Seo}.tsx` | site shell |
| `src/pages/{index,brands,about,contact}.tsx` | the four pages |
| `src/pages/_app.tsx`, `src/pages/_document.tsx`, `src/styles/globals.css` | fonts, theme, document |
| `public/sitemap.xml`, `public/robots.txt` | SEO files |

**Deleted:**
- `src/pages/blog/**`, `src/pages/clients.tsx`, `src/pages/products/**`, `src/pages/admin/**`, `src/pages/api/hello.ts`
- `public/{file,globe,next,vercel,window}.svg`, `public/favico3n.ico`
- the dependencies `chart.js`, `chartjs-chart-geo`, `react-chartjs-2`, `world-atlas`

**Running the server for smoke tests** (used by every task):

```bash
npm run build && (npx next start -p 3100 > /tmp/ejen-start.log 2>&1 &) && sleep 4
npm run test:smoke
# stop the server afterwards: kill the process listening on 3100
```

---

### Task 1: Routing foundation, cleanup, smoke harness

**Files:**
- Create: `scripts/smoke.test.mjs`
- Modify: `next.config.ts`, `package.json` (add script `"test:smoke": "node --test scripts/smoke.test.mjs"`, remove the four chart and map deps), `src/pages/_document.tsx`
- Delete: the files listed under **Deleted** above

**Interfaces:**
- Produces:
  - `scripts/smoke.test.mjs` exports nothing. It holds helpers `get(path, init?)` and `html(path)`, which use `fetch(BASE_URL + path, { redirect: "manual", ...init })`.
  - Later tasks append `describe` blocks to this file.

- [ ] **Step 1: Write the failing tests** in `scripts/smoke.test.mjs` (`describe("routing")`):
  - `GET /api/health` returns 200 with body `{"ok":true}`.
  - `<html lang="...">` for each locale:
    - `GET /` → 200, HTML contains `<html lang="en"`
    - `GET /vi` → `<html lang="vi"`
    - `GET /zh-TW` → `<html lang="zh-TW"`
  - `GET /` with header `accept-language: vi` → status 307, and `location` ends with `/vi`.
  - Redirects. Each is a `[source, expected location]` pair; assert status 301 and that `location` ends with the expected path:
    - `["/products", "/brands"]`
    - `["/vi/products", "/vi/brands"]`
    - `["/zh-TW/products", "/zh-TW/brands"]`
    - `["/clients", "/about"]`
    - `["/vi/clients", "/vi/about"]`
    - `["/blog", "/"]`
    - `["/blog/food-distribution-trends-2024", "/"]`
    - `["/vi/blog/cold-chain-management-best-practices", "/vi"]`
    - `["/admin", "/"]`
- [ ] **Step 2:** Build, start, run `npm run test:smoke`. Expected: lang, detection and redirect tests FAIL. Health passes.
- [ ] **Step 3: Implement**
  - `next.config.ts`:
    - Add `i18n: { locales: ["en","vi","zh-TW"], defaultLocale: "en", localeDetection: true }`.
    - Add `redirects()` with `statusCode: 301` for `/products/:path*` → `/brands`, `/clients` → `/about`, `/blog/:path*` → `/`, and `/admin/:path*` → `/`.
    - Keep `output: "standalone"`.
  - `_document.tsx`:
    - Remove `lang="en"`, so Next sets it from the locale.
    - Remove the keyword/language/revisit meta tags, the hidden `sr-only` block and the Organization JSON-LD. Keep charset and favicon.
  - Delete the listed files, then `npm uninstall chart.js chartjs-chart-geo react-chartjs-2 world-atlas`.
  - In `about.tsx`, `contact.tsx` and `index.tsx`, change only `<Header />` imports if needed so the build stays green.
- [ ] **Step 4:** Rebuild, restart, `npm run test:smoke`. Expected: all `routing` tests PASS. `npm run lint` is clean.
- [ ] **Step 5: Commit** `feat: i18n routing, legacy redirects, remove blog/map/admin`

### Task 2: Design tokens, i18n core, site shell, age gate

**Files:**
- Create:
  - `src/i18n/index.ts`
  - `src/i18n/dictionaries/en.ts`, `vi.ts`, `zh-TW.ts`
  - `src/data/offices.ts`
  - `src/lib/contact.ts`
  - `src/components/Layout.tsx`, `LanguageSwitcher.tsx`, `Footer.tsx`, `AgeGate.tsx`, `Seo.tsx`
- Modify:
  - `src/components/Header.tsx` (rewrite)
  - `src/pages/_app.tsx`
  - `src/styles/globals.css`
  - old `index.tsx`, `about.tsx`, `contact.tsx`: drop their own `<Header />`, since Layout now renders it
- Test: `scripts/smoke.test.mjs` (`describe("shell")`)

**Interfaces:**
- Produces from `src/i18n/index.ts`:
  - `const locales = ["en","vi","zh-TW"] as const`
  - `type Locale = (typeof locales)[number]`
  - `type Localized = Record<Locale, string>`
  - `const SITE_URL = "https://e-jen.com"`
  - `toLocale(v: string | undefined): Locale` (falls back to `"en"`)
  - `localePath(locale: Locale, path: string): string`:
    - `en` returns `path` unchanged.
    - Other locales return `/${locale}${path === "/" ? "" : path}`.
  - `getDictionary(locale: Locale): Dictionary`
  - `useLocale(): Locale`, which reads `useRouter().locale`
  - `useT(): Dictionary`
- Produces from `en.ts`:
  - `export const en = {...}` and `export type Dictionary = typeof en`
  - `vi.ts` and `zh-TW.ts` must be typed `: Dictionary`, so a missing or extra key fails `tsc`.
  - Top-level sections: `nav`, `cta`, `footer`, `ageGate`, `meta`, `home`, `brands`, `about`, `contact`, `foodCategories`.
  - This task fills `nav`, `cta`, `footer` and `ageGate`. Later tasks add their own sections to all three files.
- Produces from `src/data/offices.ts`:
  - `interface Office { id: "vietnam" | "taiwan"; city: Localized; contactName: string; role: Localized; address: string; phone: string; phoneHref: string; email: string; mapsUrl: string }`
  - `const offices: Office[]`, Vietnam first.
  - `mapsUrl` is `https://www.google.com/maps/search/?api=1&query=` + `encodeURIComponent(address)`.
- Produces from `src/lib/contact.ts`:
  - `inquiryMailto(locale: Locale): string`
  - It returns `mailto:hongdaongo@gmail.com?cc=poisonivy731@gmail.com&subject=…&body=…`. Subject and body are the localized `contact.inquirySubject` and `contact.inquiryBody`, each passed through `encodeURIComponent`.
  - Add those two keys here.
- Produces from `Seo.tsx`:
  - `Seo({ title, description, path, jsonLd }: { title: string; description: string; path: "/" | "/brands" | "/about" | "/contact"; jsonLd?: object })`
  - Emits:
    - `<title>` and meta description
    - `<link rel="canonical" href={SITE_URL + localePath(locale, path)}>`
    - one `<link rel="alternate" hrefLang={l} href=…>` per locale, plus `x-default` pointing at the `en` URL
    - `og:title`, `og:description`, `og:url`, `og:locale`
    - optional JSON-LD
- Produces from `Layout.tsx`: `Layout({ children })`, which renders Header, `<main>`, Footer and AgeGate. `_app` wraps every page in it.

**Fixed data:**

| Office | `contactName` | `role` (en) | `address` | `phone` / `phoneHref` | `email` |
|---|---|---|---|---|---|
| Vietnam | Hong Dao Ngo | Vice President | `36/27/48 Bui Tu Toan Street, An Lac Ward, Ho Chi Minh City, Vietnam` | `+84 906 151 095` / `tel:+84906151095` | `hongdaongo@gmail.com` |
| Taiwan | Ivy Chuang | Vice President | `6F, Sec. 1, Taiwan Blvd., Taichung, Taiwan` | `+886 912 621 915` / `tel:+886912621915` | `poisonivy731@gmail.com` |

**Fixed copy:**

| key | en | vi | zh-TW |
|---|---|---|---|
| nav.home / brands / about / contact | Home / Brands / About / Contact | Trang chủ / Thương hiệu / Giới thiệu / Liên hệ | 首頁 / 代理品牌 / 關於我們 / 聯絡我們 |
| cta.inquiry | Send an inquiry | Gửi yêu cầu | 立即詢價 |
| footer.responsible | Please drink responsibly. Not for sale to persons under 18. | Hãy uống có trách nhiệm. Không bán cho người dưới 18 tuổi. | 請理性飲酒，未滿 18 歲禁止飲酒。 |
| ageGate.question | Are you 18 or older? | Bạn đã đủ 18 tuổi chưa? | 您是否已滿 18 歲？ |
| ageGate.yes / no | Yes, I am 18+ / No | Có, tôi đủ 18 tuổi / Chưa | 是，我已滿 18 歲 / 否 |
| ageGate.denied | Sorry, you must be of legal drinking age to visit this site. | Rất tiếc, bạn cần đủ tuổi uống rượu theo quy định để truy cập trang này. | 抱歉，未滿法定飲酒年齡者無法瀏覽本網站。 |

The language switcher labels are `EN`, `VI` and `中文`.

- [ ] **Step 1: Write the failing tests** (`describe("shell")`):
  - **Navigation and footer, per locale.** For each `[prefix, locale]` in `[["", "en"], ["/vi", "vi"], ["/zh-TW", "zh-TW"]]`, the HTML of `${prefix || "/"}` contains:
    - that locale's `nav.brands` label
    - that locale's `footer.responsible` text
    - `tel:+84906151095`
  - **Switcher keeps the page.** The HTML of `/vi/about` contains:
    - `href="/zh-TW/about"`
    - `href="/about"`
- [ ] **Step 2:** Build, start, run the smoke tests. Expected: `shell` FAILS.
- [ ] **Step 3: Implement**

  **Theme (`globals.css`, Tailwind v4 `@theme`):**
  - Colors:
    - `--color-ink: #17130f`, `--color-ink-soft: #2a241e`
    - `--color-cream: #f7f2e8`, `--color-sand: #e9dfcc`
    - `--color-brand: #d03234`, `--color-brand-dark: #a8262a`
    - `--color-amber: #b08d57`
  - `--font-sans: var(--font-body), "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif`
  - `--font-display: var(--font-heading), Georgia, serif`
  - Under `:lang(zh-TW)`, headings use the sans stack.
  - Remove the dark-mode media query and the Arial body font.

  **Fonts (`_app.tsx`):**
  - `Playfair_Display`: `subsets: ["latin","vietnamese"]`, `variable: "--font-heading"`
  - `Be_Vietnam_Pro`: `subsets: ["latin","vietnamese"]`, `weight: ["400","500","600","700"]`, `variable: "--font-body"`
  - Put both variables on the wrapper element.

  **Header:**
  - Light (cream) and sticky, with the existing logo.
  - Holds the nav, the switcher and a brand-red inquiry button linking to `/contact`.
  - Below `md` it collapses to a menu button.

  **LanguageSwitcher:**
  - Renders `<Link href={router.asPath} locale={l}>` for each locale.
  - On click it sets `document.cookie = "NEXT_LOCALE=<l>; path=/; max-age=31536000"`.

  **Footer:**
  - Dark ink background.
  - Shows both offices, the nav links, `footer.responsible` and `© {current year} EJEN Company Limited`.

  **AgeGate:**
  - Client-only: render nothing until mounted.
  - Reads and writes `localStorage["ejen-age-verified"] === "1"`.
  - Shows a full-screen overlay when the flag is not set.
  - "No" switches the overlay to `ageGate.denied`, with no way through.
- [ ] **Step 4:** Rebuild, restart, run the smoke tests. Expected: `routing` and `shell` PASS. `npm run lint` is clean.
- [ ] **Step 5: Commit** `feat: trilingual site shell, theme, age gate`

### Task 3: Home page

**Files:**
- Create: `src/data/brands.ts`
- Rewrite: `src/pages/index.tsx`
- Modify: the three dictionaries (`meta.home`, `home`)
- Test: `scripts/smoke.test.mjs` (`describe("home")`)

**Interfaces:**
- Consumes: `useT`, `useLocale`, `Seo`, `localePath`, `SITE_URL`, `offices`, `Localized`.
- Produces from `src/data/brands.ts`:
  - `interface Brand { slug: string; name: string; category: "spirits" | "food"; origin: Localized; kind: Localized; description: Localized }`
  - `const brands: Brand[]`, containing the single SPEY record
  - `featuredBrand(): Brand`, which returns the first `spirits` brand

**SPEY record:**
- `slug: "spey"`, `name: "SPEY"`, `category: "spirits"`
- `origin`: en `Scotland`, vi `Scotland`, zh-TW `蘇格蘭`
- `kind`: en `Single Malt Scotch Whisky`, vi `Rượu whisky mạch nha đơn Scotland`, zh-TW `蘇格蘭單一麥芽威士忌`
- `description`: two factual sentences per locale: "a single malt Scotch whisky from Scotland" and "EJEN is the agent for SPEY in Vietnam". Nothing else.

**Home headline (`home.heroTitle`, fixed):**
- en: "Your partner for spirits and food brands in Vietnam"
- vi: "Đối tác phân phối rượu và thực phẩm của bạn tại Việt Nam"
- zh-TW: "您在越南的酒品與食品代理夥伴"

**Page sections, in order:**
1. **Hero:** dark ink background. `heroTitle`, a one-line subtitle about domestic distribution and export, and two buttons: `cta.inquiry` (→ `/contact`) and a "view brands" button (→ `/brands`).
2. **Two pillars:** spirits agency and food agency.
3. **Featured brand:** one large block from `featuredBrand()`, with name, kind, origin, description and an inquiry button. No bottle image; use a typographic panel.
4. **Services:** domestic sales in Vietnam, and export.
5. **Why EJEN:** offices in Vietnam and Taiwan, local distribution channels, and domestic and export handled in one place.
6. **Closing CTA.**

The home page's `Seo` also passes Organization JSON-LD:
- `name: "EJEN Company Limited"`, `url: SITE_URL`, `logo: SITE_URL + "/images/logo.png"`
- one `address` (PostalAddress) per office
- `contactPoint` with the Vietnam phone

- [ ] **Step 1: Write the failing tests** (`describe("home")`). For each locale prefix, the home HTML contains:
  - that locale's `heroTitle`
  - `SPEY`
  - `rel="canonical" href="https://e-jen.com{localePath}"`
  - `hreflang="vi" href="https://e-jen.com/vi"`
  - `hreflang="x-default"`
  - `"url":"https://e-jen.com"`
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement `brands.ts`, the dictionary sections and `index.tsx`.
- [ ] **Step 4:** Run them. Expected: PASS, with earlier blocks still passing. Lint is clean.
- [ ] **Step 5: Commit** `feat: home page with SPEY feature`

### Task 4: Brands page and image optimization

**Files:**
- Create: `src/pages/brands.tsx`
- Modify: dictionaries (`meta.brands`, `brands`, `foodCategories`), and `public/images/{beverages,snacks,frozen-food,packaged-food}-category.jpg` (re-encoded)
- Test: `scripts/smoke.test.mjs` (`describe("brands")`)

**Interfaces:**
- Consumes: `brands`, `Seo`, `useT`, `inquiryMailto` (optional per-card button), `localePath`.
- Produces: `foodCategories` dictionary section, keyed `beverages | snacks | frozenFood | packagedFood`, each `{ title: string; description: string }`. The page maps keys to the four image files.

**Page layout:**
- **Hero:** short.
- **"Spirits" section:** one card per `category === "spirits"` brand (SPEY), showing name, kind, origin, description and an inquiry link.
- **"Food & beverage" section:** the four category cards with photos, using `next/image` with `sizes`.
- The food descriptions are generic rewrites of the old text. They name no brands or SKUs.

- [ ] **Step 1: Write the failing tests** (`describe("brands")`):
  - **Page content, per locale.** `/brands`, `/vi/brands` and `/zh-TW/brands` each return 200. The HTML contains `SPEY` and all four of that locale's `foodCategories.*.title`.
  - **Image size.** Use `fs.statSync` on each `public/images/*-category.jpg`. Each must be ≤ 307200 bytes.
- [ ] **Step 2:** Run them. Expected: FAIL. The page is missing, and the images are 3–7 MB.
- [ ] **Step 3: Re-encode the images and implement the page**
  - Re-encode each image in place with the sharp copy already in `node_modules`: `.resize({ width: 1920, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true })`.
  - If a file is still over 300 KB, lower the quality in steps of 5.
  - Then implement the page and the dictionary sections.
- [ ] **Step 4:** Run them. Expected: PASS, with all earlier blocks still passing.
- [ ] **Step 5: Commit** `feat: brands page; compress category images`

### Task 5: About and Contact pages

**Files:**
- Rewrite: `src/pages/about.tsx`, `src/pages/contact.tsx`
- Modify: dictionaries (`meta.about`, `meta.contact`, `about`, `contact`)
- Test: `scripts/smoke.test.mjs` (`describe("about-contact")`)

**Interfaces:**
- Consumes: `offices`, `inquiryMailto`, `Seo`, `useT`.

**About page:**
- Company story rewritten for the brand-agency business: spirits and food, domestic and export.
- The two offices.
- Leadership: Ivy Chuang (Taiwan) and Hong Dao Ngo (Vietnam), both Vice President.
- No "markets served" list.

**Contact page:**
- Two office cards with `tel:`, `mailto:` and a "view on map" link (`mapsUrl`, `target="_blank" rel="noopener"`).
- A prominent "send inquiry" button with `href={inquiryMailto(locale)}`.

- [ ] **Step 1: Write the failing tests** (`describe("about-contact")`):
  - **Pages and links, per locale.** About and contact both return 200.
    - The about page contains `Hong Dao Ngo` and `Ivy Chuang`.
    - The contact page contains `tel:+886912621915`, `mailto:poisonivy731@gmail.com` and `https://www.google.com/maps/search/?api=1&amp;query=36%2F27%2F48`.
  - **Encoded inquiry link.** On `/vi/contact` and `/zh-TW/contact`, the inquiry `href`, extracted by regex `href="(mailto:hongdaongo@gmail\.com\?[^"]+)"`:
    - matches `/^[\x21-\x7e]+$/` (only printable ASCII, so no raw spaces or non-ASCII)
    - decodes (after replacing `&amp;`) to a subject equal to that locale's `contact.inquirySubject`
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement both pages and their dictionary sections.
- [ ] **Step 4:** Run them. Expected: PASS, with everything else still passing.
- [ ] **Step 5: Commit** `feat: about and contact pages`

### Task 6: SEO files, site-wide guards, verification, ship

**Files:**
- Create: `public/sitemap.xml`, `public/robots.txt`
- Test: `scripts/smoke.test.mjs` (`describe("site")`)

**SEO files:**
- `sitemap.xml` has 12 `<url>` entries: 4 pages × 3 locales, with absolute `https://e-jen.com` URLs. Each entry carries `xhtml:link rel="alternate" hreflang` siblings.
- `robots.txt` contains:
  ```
  User-agent: *
  Allow: /
  Sitemap: https://e-jen.com/sitemap.xml
  ```

- [ ] **Step 1: Write the failing tests** (`describe("site")`):
  - **All 12 pages.** For every page × locale:
    - status is 200
    - `<html lang` matches the locale
    - the HTML contains `rel="canonical" href="https://e-jen.com`, so every page uses `Seo`
    - the HTML does **not** match `/(?<![-\w])ejen\.com/i` or `/North America/i`
  - `GET /sitemap.xml` returns 200 with exactly 12 `<loc>` entries.
  - `GET /robots.txt` contains `Sitemap: https://e-jen.com/sitemap.xml`.
- [ ] **Step 2:** Run them. Expected: FAIL on sitemap and robots.
- [ ] **Step 3:** Add the two files.
- [ ] **Step 4: Run the full suite and lint.**
  - Run: `npm run lint && npm run build && npm run test:smoke` (with the server restarted).
  - Expected: 0 failures.
- [ ] **Step 5: Manual checks in a real browser** against `http://localhost:3100`:
  - **Layout.** Screenshot the home, brands and contact pages at 375px and 1440px in all three locales. Expected:
    - nothing overflows horizontally
    - Vietnamese diacritics render in both fonts
    - Chinese headings use the sans stack
  - **Age gate:**
    - A first visit shows the gate.
    - "No" shows the refusal.
    - Clear storage, then answer "Yes". The gate never appears again after reload.
  - **Language choice sticks.** Pick 中文 on `/vi/brands`. You land on `/zh-TW/brands`. Visiting `/` then stays on `/zh-TW`.
- [ ] **Step 6: Commit** `feat: sitemap, robots, site-wide content guards`
- [ ] **Step 7: Ship**
  - Run `git checkout main && git merge --ff-only redesign && git push origin main`.
  - Watch the Coolify deployment of app `ndyubukaspmx2omdg3mbf6ti` until the new container is healthy.
  - Then run the smoke suite against production: `BASE_URL=https://e-jen.com npm run test:smoke`. Expected: 0 failures. The image-size test reads local files and still passes.
