# Gazi Rehber — Agent Operating Protocol

This section defines the mandatory engineering rules, architecture constraints, tooling directives, and verification gates for all AI agents and contributors working in the **Gazi Rehber** (`gazirehber`) repository.

Always read `SPEC.md` alongside this file before planning or modifying code.

---

## 1. Core Engineering Rules

Every agent operating within this codebase must strictly adhere to the following rules:

1. **Always Read Relevant Specs & Configs Before Planning**
   Before creating an implementation plan or modifying code, read `SPEC.md`, `content.config.ts`, `nuxt.config.ts`, and any relevant files under `docs/` (if present). Never guess collection schemas, route paths, or runtime config keys.

2. **Always Keep Docs & Config Examples Synchronized**
   Whenever an agent adds, modifies, deprecates, or removes a route, collection schema field, Nitro API endpoint, environment variable, or build/deployment command, update `SPEC.md`, `.env.example`, and any affected `docs/` files in the same session. Stale documentation is a defect.

3. **Write Automated Tests in `tests/`**
   Any new server route, validation logic, utility, or bug fix must include automated tests under `tests/` executed via `bun test`:
   - Nitro API & route handlers (`server/api/report.post.ts`, `server/routes/llms.txt.ts`): Zod validation, error handling, response format, and headers.
   - Content validation: verify `content/rehber/*.md` frontmatter and `content/{topluluklar,baglantilar,uygulamalar}/*.yml` entries, plus ASCII `kebab-case` filenames, against `content.config.ts`.

4. **Provide Precise Explanations of Changes**
   Plans, commit messages, and summaries must specify exact technical modifications: file paths, symbol/component names, schema or behavior changes, and engineering rationale. Avoid vague statements like "fixed bugs" or "updated code".

5. **Seek Practical Optimizations While Planning**
   Optimize for the actual constraints of Gazi Rehber during design:
   - Mobile-first UX and minimal client-side JS bundle size (fast loading over mobile networks and Eduroam).
   - Efficient `@nuxt/content` v3 queries (use `queryCollectionSearchSections('rehber')` for search and avoid fetching full parsed document bodies when only metadata is needed).
   - Low memory overhead during `bun run build` (deployed on a resource-constrained VDS) and sensible `@vite-pwa/nuxt` caching.

6. **Provide Opinions & Critique After Each Plan**
   Every implementation plan must conclude with an objective engineering critique covering:
   - Strengths and architectural fit.
   - Potential failure modes, edge cases, security/abuse risks, or build/runtime bottlenecks.
   - Maintenance overhead and simpler alternatives.

7. **Perform Strict Cleanup Post-Implementation**
   Leave no garbage behind. Before finishing:
   - Delete scratch files, temporary shell scripts, and debug logs.
   - Terminate orphaned dev servers or background processes.
   - Remove dead commented-out code, unused imports, and temporary `console.log` statements.

8. **Think Simple, Keep Changes Minimalistic**
   Implement the simplest, most direct, robust solution that satisfies `SPEC.md`. Do not introduce unnecessary abstractions, premature design patterns, or extra third-party dependencies.

9. **Strict Scope Boundaries (No Forbidden Infrastructure)**
   Per `SPEC.md`, the following are strictly out of scope and prohibited unless explicitly approved by the user:
   - User authentication, accounts, or session systems.
   - External databases (PostgreSQL, MySQL, MongoDB, etc.).
   - Headless CMS platforms (Strapi, Sanity, etc.).
   - Separate backend services (Elysia, Express, Fastify, etc.) — all server endpoints live in Nuxt Nitro (`server/`).

10. **Strict `@nuxt/content` v3 Compliance**
    - Exclusively use `@nuxt/content` v3 APIs: `defineContentConfig`, `defineCollection`, `queryCollection`, and `queryCollectionSearchSections`.
    - Deprecated v2 APIs (`queryContent` and legacy v2 query helpers) are strictly forbidden.
    - All queries and content files must strictly match the Zod schemas defined in `content.config.ts`.

11. **Zero Romanticism & Clear Audience Separation**
    - **Technical Docs, Specs, Plans & Comments**: Written exclusively for software engineers and LLMs — objective, deterministic, zero marketing fluff.
    - **Student Content (`content/rehber/`, `content/topluluklar/`)**: Written in clear, direct, practical Turkish for Gazi University students and structured cleanly for LLM consumption via `/llms.txt`.

12. **Language & Typography Standard**
    - **Code, Identifiers, Types & Technical Comments**: Standard technical English (preserving domain route/collection slugs locked in `SPEC.md`: `rehber`, `topluluklar`, `baglantilar`, `uygulamalar`, `katki`, `yeni-baslayanlar`, `burokrasi`, `kampus`, `akademik`, `fakulte`).
    - **User-Facing UI Copy, Content (`content/`) & `SPEC.md`**: Turkish.
    - **Zero-Emoji Policy**: Emojis are prohibited in code, comments, commit messages, technical docs, and scraped content files. Use icon components / SVGs in UI components instead.

13. **Modular Nuxt 4 & Nitro Architecture**
    - Follow the native **Nuxt 4** `app/` directory structure strictly (`app/app.vue`, `app/pages/`, `app/components/`, `app/composables/`, `app/layouts/`, `app/utils/`). Never place client pages or components at the repository root.
    - Place shared client/server types or Zod schemas (when reused on both sides) in `shared/`.
    - Keep `content.config.ts` at the repository root as the single source of truth for content schemas.
    - Place server-only logic strictly under `server/api/` and `server/routes/` with explicit Zod validation on all write endpoints (`POST /api/report`).
    - Never expose private secrets (`NUXT_GITHUB_TOKEN`) to client bundles or `runtimeConfig.public`, and never inline `process.env` secrets into `nuxt.config.ts` build output; define empty string defaults (`''`) in `runtimeConfig` for runtime override.
    - Keep UI components modular using Tailwind CSS and `shadcn-vue` with mobile-first layouts.

14. **Strict Verification & Execution Gate**
    Never mark an implementation complete without running and passing verification checks (`bunx nuxi typecheck`, `bun test`, and `bun run build`). If checks fail or dependencies/environments are missing, halt implementation and report exact diagnostic logs to the user.

---

## 2. Documentation & Content Conventions

### Engineering Documentation
- `SPEC.md` is the primary technical specification and source of truth.
- Keep documentation lean. Only add focused files under `docs/<topic>.md` when a subsystem genuinely warrants separate documentation; do not create boilerplate nested doc trees.
- Any Mermaid diagrams must use valid syntax (quote labels containing brackets or special characters) and accurately reflect real system boundaries.

### Content & Scraping Rules (`content/`)
Agents authoring or scraping Gazi University information must write directly into the collection paths defined in `content.config.ts`:
- **Guides (`content/rehber/<slug>.md`)**:
  - Filenames must be lowercase ASCII `kebab-case` (no Turkish characters such as `ç, ğ, ı, ö, ş, ü`).
  - Frontmatter must satisfy the `rehber` Zod schema (`title`, `description`, `category`, `officialUrl`, `tags`, `updatedAt`). Always populate `officialUrl` when sourced from an official university page.
  - Strip all HTML/navigation/footer artifacts; use clean Markdown heading hierarchy (`##`, `###`) and step-by-step lists.
- **Student Clubs (`content/topluluklar/<slug>.yml`)**:
  - One `.yml` file per club (for clean GitHub PR diffs), strictly matching the `topluluklar` Zod schema (`name`, `category`, `description`, `isActive`, plus optional detail fields like `shortCode`, `about`, `tags`, `events`, `campus`, `meetingSchedule`, `verifiedTerm`, `verifiedAt`, `links`).
- **Official Links (`content/baglantilar/<slug>.yml`)**:
  - One `.yml` file per university service/portal matching the `baglantilar` Zod schema (`title`, `description`, `url`, `category`, `featured`, `order`).
- **Student Apps & Project Ideas (`content/uygulamalar/<slug>.yml`)**:
  - One `.yml` file per app, open-source student tool, or idea matching the `uygulamalar` Zod schema (`name`, `developer`, `description`, `sourceType`, `status`, `platforms`, optional `url`/`repoUrl`/`icon`/`badgeText`, `ctaLabel`). Heavy projects needing auth/DB must live in their own repositories and only be showcased here.

---

## 3. Tooling, Runtime & Deployment Directives

### Bun Directives
[Bun](https://bun.sh) is the primary runtime, package manager, and test runner.
- **Package Management**: Use `bun install`, `bun add <pkg>`, and `bun add -d <pkg>`.
- **Single Lockfile**: Keep `bun.lock` as the sole lockfile. Never commit `package-lock.json`, `yarn.lock`, or `pnpm-lock.yaml`.
- **Tests**: Execute with `bun test`.

### Stack & Runtime Constraints
- **Framework**: Nuxt 4 (Vue 3, TypeScript, native `app/` directory structure) with Nitro server.
- **Content**: `@nuxt/content` v3 (`content.config.ts`, `queryCollection`, `queryCollectionSearchSections`).
- **UI**: Tailwind CSS (`@tailwindcss/typography` for guide prose) + `shadcn-vue`, mobile-first.
- **PWA**: `@vite-pwa/nuxt` with `registerType: 'autoUpdate'` and 192x192 / 512x512 icons.
- **Production & Network**: Built with `bun run build`, served via PM2 (`bun .output/server/index.mjs`) on port 3000 behind Cloudflare Tunnel (`cloudflared`) for HTTPS and Eduroam/ULAKBİM accessibility.

### Environment Variables & `runtimeConfig`
Only `NUXT_*` and `NUXT_PUBLIC_*` environment variables automatically override `runtimeConfig` keys at runtime in Nuxt 4. Keep `.env.example` synchronized with `nuxt.config.ts`:
- `NUXT_PUBLIC_SITE_URL` (`runtimeConfig.public.siteUrl`) — Public site URL (e.g., `https://gazirehber.wiki`), available on client and server.
- `NUXT_PUBLIC_GITHUB_REPO` (`runtimeConfig.public.githubRepo`) — Public open-source repo slug (`owner/repo`), available on client ("Edit on GitHub" links) and server (`POST /api/report`).
- `NUXT_GITHUB_TOKEN` (`runtimeConfig.githubToken: ''`) — Server-only Fine-Grained PAT scoped strictly to `issues: write` on the target repo, overridden at runtime.

---

## 4. Workspace Structure & Quick Commands

### Workspace Anatomy (Nuxt 4)

```text
gazirehber/
├── app/
│   ├── app.vue                 # Root Vue application shell
│   ├── error.vue               # Custom 404 & fatal error page (Nuxt 4 error handler)
│   ├── components/             # shadcn-vue and custom Vue components
│   ├── composables/            # Auto-imported Vue composables
│   ├── layouts/                # Page layouts
│   ├── pages/
│   │   ├── index.vue           # Home (Smart Search + Quick Access Cards)
│   │   ├── rehber/
│   │   │   ├── index.vue       # Category-filtered guide list
│   │   │   └── [...slug].vue   # Markdown detail view (<ContentRenderer />)
│   │   ├── topluluklar/
│   │   │   ├── index.vue       # Filterable student clubs directory
│   │   │   └── [slug].vue      # Student club detail view
│   │   ├── baglantilar.vue     # Official university links gateway
│   │   ├── uygulamalar.vue     # Student tools, official apps & project ideas
│   │   └── katki.vue           # Error report / info & app suggestion form
│   └── utils/                  # Auto-imported client utilities
├── content/
│   ├── rehber/                 # Turkish Markdown (.md) student guides
│   ├── topluluklar/            # Turkish YAML (.yml) student club entries
│   ├── baglantilar/            # Turkish YAML (.yml) official university links
│   └── uygulamalar/            # Turkish YAML (.yml) student tools & ideas
├── public/                     # Static assets (PWA icons, humans.txt, .well-known/security.txt)
├── server/
│   ├── api/
│   │   └── report.post.ts      # Zod-validated GitHub Issue creation endpoint
│   ├── middleware/
│   │   └── text-plain.ts       # Accept: text/plain content negotiation for agents
│   ├── routes/
│   │   └── llms.txt.ts         # Dynamic plain-text LLM index (/llms.txt)
│   └── utils/                  # Server formatting & GitHub/plain-text helpers
├── shared/                     # Shared types/schemas used by both app/ and server/
├── tests/                      # Bun automated tests (server handlers, schema checks)
├── content.config.ts           # @nuxt/content v3 collections & Zod schemas
├── nuxt.config.ts              # Nuxt 4, Tailwind, shadcn-vue, Content v3, PWA config
├── SECURITY.md                 # Responsible disclosure & safe harbor security policy
├── SPEC.md                     # Technical specification
└── .env.example                # Documented environment variables
```

### Quick Commands Reference

| Operation | Command | Description |
| :--- | :--- | :--- |
| **Install Dependencies** | `bun install` | Installs packages using `bun.lock`. |
| **Start Dev Server** | `bun run dev` | Runs Nuxt development server with HMR. |
| **Typecheck** | `bunx nuxi typecheck` | Verifies Vue/TypeScript types across `app/` and `server/`. |
| **Run Tests** | `bun test` | Runs automated test suites via Bun. |
| **Production Build** | `bun run build` | Builds Nuxt SSR/Nitro bundle into `.output/`. |
| **Run Production Server** | `bun .output/server/index.mjs` | Runs the compiled Nitro server (PM2 entrypoint). |
| **Git Status** | `git status -sb` | Displays compact git status and tracked branch. |

---

## 5. Mandatory Agent Planning & Critique Checklist

When preparing an implementation plan, include:
1. **Spec & Schema Verification**: Confirm which sections of `SPEC.md` and `content.config.ts` were checked.
2. **Impact Analysis**: List all affected `app/` pages/components, Nitro `server/` routes, `content/` files, schemas, or env vars.
3. **Performance & Footprint**: Note mobile bundle impact, `@nuxt/content` query efficiency, PWA caching, or VDS build memory considerations.
4. **Verification Strategy**: Specify exact commands (`bunx nuxi typecheck`, `bun test`, `bun run build`) and relevant acceptance checks from `SPEC.md` §8.
5. **Critique Section**: Enumerate trade-offs, edge cases, potential security/abuse vectors (e.g., `/api/report` spam/validation), and simpler alternatives.
6. **Documentation Sync**: List which files (`SPEC.md`, `.env.example`, `docs/`) will be updated after implementation.
