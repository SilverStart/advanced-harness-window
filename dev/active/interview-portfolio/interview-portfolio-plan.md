# Interview Portfolio - Strategic Plan

## Executive Summary

Add a static chat-style portfolio section to the existing Next.js 15 app that displays Unity developer mock interview conversations driven by AI interviewers. The feature requires no backend — all data lives in typed JSON files under `src/data/interviews/`. Three new routes are added (`/about`, `/interviews`, `/interviews/[id]`) following the existing page-shell pattern used in `src/app/page.tsx`.

## Current State

The app is a minimal Next.js 15 (App Router) shell with Firebase auth, shadcn/ui primitives (CVA + `cn()`), Tailwind CSS 4 custom tokens, and Lucide icons. There are no markdown-rendering, syntax-highlighting, or animation packages installed. The `next.config.ts` has no `esmExternals` flag and does not whitelist any new external dependencies. The `Navbar` hard-codes a single "Home" link and will need the new routes added. The `src/types/index.ts` barrel is minimal and does not define interview domain types.

## Proposed Solution

### Architecture

```
Static JSON → src/data/interviews/index.ts (loader) → Server Components
                                                        ↓
                                            react-markdown (client boundary)
                                            shiki codeToHtml (server async)
                                            motion reveal (client thin shell)
```

- **Pages** are React Server Components (RSC) — data loading happens at build time, zero client JS for page skeletons.
- **ChatBubble** renders markdown via `react-markdown` inside a `"use client"` boundary because `react-markdown` v9 is ESM-only and requires the browser runtime for its plugin chain.
- **CodeBlock** is a `async` Server Component that calls `shiki`'s `codeToHtml()` — no client JS shipped for syntax highlighting.
- **Motion animations** are thin `"use client"` wrappers that import from the `motion` library and receive pre-rendered RSC children as props.
- **OG images** are generated server-side via `app/api/og/route.tsx` using `@vercel/og` (ImageResponse).

### Technology Additions

| Package | Why | Constraint |
|---|---|---|
| `react-markdown` | Render markdown content | ESM-only v9 — needs `esmExternals: true` in `next.config.ts` |
| `remark-gfm` | Tables, strikethrough, task lists | Peer of react-markdown |
| `shiki` | SSR C# syntax highlighting, zero client JS | `async` Server Component only |
| `motion` | Message reveal animations | Always `"use client"` |
| `@vercel/og` | OG image generation | API route only |

### Route Map

| Route | File | Type |
|---|---|---|
| `/about` | `src/app/about/page.tsx` | RSC |
| `/interviews` | `src/app/interviews/page.tsx` | RSC |
| `/interviews/[id]` | `src/app/interviews/[id]/page.tsx` | RSC + `generateStaticParams` |
| `/api/og` | `src/app/api/og/route.tsx` | Edge route |
| `sitemap.xml` | `src/app/sitemap.ts` | RSC |
| `robots.txt` | `src/app/robots.ts` | RSC |

## Implementation Phases

### Phase 1: Foundation (1.5 days)

**Goal**: All packages installed, config patched, types defined, sample data file ready. Nothing visible yet, but the build passes.

**Tasks**:
- [ ] Install new packages — File: `frontend/package.json` — Size: S
- [ ] Patch `next.config.ts` with `esmExternals: true` and Turbopack `resolveExtensions` — File: `frontend/next.config.ts` — Size: S
- [ ] Define interview TypeScript types — File: `frontend/src/types/interview.ts` — Size: S
- [ ] Create data loader barrel — File: `frontend/src/data/interviews/index.ts` — Size: S
- [ ] Author `sample-unity-physics.json` with 10+ realistic messages including C# code blocks — File: `frontend/src/data/interviews/sample-unity-physics.json` — Size: M
- [ ] Update `Navbar` nav links array to include About and Interviews — File: `frontend/src/components/layout/Navbar.tsx` — Size: S

### Phase 2: Core Components (2 days)

**Goal**: All chat UI primitives built, individually renderable, styled to match existing Tailwind token system.

**Tasks**:
- [ ] `TopicBadge` — CVA badge wrapper with difficulty and topic color variants — File: `frontend/src/components/portfolio/TopicBadge.tsx` — Size: S
- [ ] `InterviewCard` — shadcn `Card` composition for list page — File: `frontend/src/components/portfolio/InterviewCard.tsx` — Size: M
- [ ] `CodeBlock` — async Server Component calling `shiki` `codeToHtml()` with `github-light` / `github-dark` themes; wraps output in `dangerouslySetInnerHTML` — File: `frontend/src/components/chat/CodeBlock.tsx` — Size: M
- [ ] `ChatBubble` — `"use client"` component; renders `react-markdown` with custom component map that delegates `code` blocks to `CodeBlock`; role-based alignment and color — File: `frontend/src/components/chat/ChatBubble.tsx` — Size: L
- [ ] `ChatHeader` — session title, AI model badge, date, difficulty badge — File: `frontend/src/components/chat/ChatHeader.tsx` — Size: S
- [ ] `ChatSidebar` — sticky list of session titles for desktop; collapsible on mobile — File: `frontend/src/components/chat/ChatSidebar.tsx` — Size: M
- [ ] `TypingIndicator` — three-dot animated indicator used as Suspense fallback — File: `frontend/src/components/chat/TypingIndicator.tsx` — Size: S
- [ ] `ChatContainer` — orchestrates layout: `ChatHeader` + scrollable bubble list + optional sidebar; applies `content-visibility: auto` per message row — File: `frontend/src/components/chat/ChatContainer.tsx` — Size: M
- [ ] `MessageReveal` — thin `"use client"` motion wrapper that fades/slides each bubble in on mount — File: `frontend/src/components/chat/MessageReveal.tsx` — Size: S

### Phase 3: Pages and Routes (1 day)

**Goal**: All three public pages render with real data; `generateMetadata` in place per page.

**Tasks**:
- [ ] `/about` page — personal intro, tech stack, links to interview list — File: `frontend/src/app/about/page.tsx` — Size: M
- [ ] `/interviews` list page — renders `InterviewCard` grid from all sessions; `generateMetadata` — File: `frontend/src/app/interviews/page.tsx` — Size: M
- [ ] `/interviews/[id]` detail page — loads session by id, renders `ChatContainer`; `generateStaticParams` + `generateMetadata` — File: `frontend/src/app/interviews/[id]/page.tsx` — Size: M

### Phase 4: SEO and Infrastructure (0.5 day)

**Goal**: OG images, sitemap, and robots live; Lighthouse SEO score stays 100.

**Tasks**:
- [ ] `sitemap.ts` — includes `/about`, `/interviews`, and each `[id]` — File: `frontend/src/app/sitemap.ts` — Size: S
- [ ] `robots.ts` — allow all, point to sitemap — File: `frontend/src/app/robots.ts` — Size: S
- [ ] OG image API route — generates branded card with title + topic using `@vercel/og` `ImageResponse` — File: `frontend/src/app/api/og/route.tsx` — Size: M

## Risk Assessment

- **High Risk: ESM / Turbopack compatibility of `react-markdown` v9** — `react-markdown` and its remark plugins are pure ESM. Without `esmExternals: true` in `next.config.ts`, the Webpack build fails; Turbopack handles ESM natively but requires `resolveExtensions` config. Mitigation: set both flags in Phase 1 and run `pnpm build` to validate before writing any component code.
- **Medium Risk: `shiki` bundle size and cold-start latency** — `shiki` loads language grammars lazily but the initial import can be slow in development. Mitigation: create a singleton `getShikiHighlighter()` helper in `src/lib/shiki.ts` that caches the highlighter instance across requests using a module-level `Promise`.
- **Medium Risk: `motion` client boundary leaking into RSC tree** — wrapping too many components in `"use client"` defeats SSR benefits. Mitigation: `MessageReveal` is the sole motion boundary; it accepts `children` as RSC-rendered React nodes passed from the server. All other chat components remain RSC unless they need browser APIs.
- **Low Risk: `@vercel/og` not installed** — `@vercel/og` is bundled with Next.js 15 as a sub-export (`next/og`). No additional install needed, but the import path must be `next/og`, not `@vercel/og`.

## Success Metrics

- Build passes with zero TypeScript errors (`pnpm build`)
- No runtime console errors on `/interviews/[id]` with C# code blocks rendered
- LCP < 2000ms on `/interviews` list page (Lighthouse)
- FCP < 1000ms on `/interviews/[id]` chat page
- Lighthouse SEO score = 100 (all pages have `generateMetadata`, OG tags, canonical)
- `content-visibility: auto` confirmed via DevTools rendering tab (no layout thrashing)

## Dependencies

**Code (must be done in order):**
1. Phase 1 (packages + config + types + data) must complete before any Phase 2 work
2. `CodeBlock` must be stable before `ChatBubble` (it is referenced by the markdown component map)
3. `ChatContainer` + all sub-components must be complete before Phase 3 pages
4. Phase 3 pages must exist before Phase 4 sitemap can enumerate real routes

**External:**
- No backend dependency — all data is static JSON
- `pnpm` must be available (`node_modules` installed)
- Node.js 20+ required for `shiki` and `@vercel/og`

## Timeline

Total: ~5 days across 4 phases

| Phase | Duration | Deliverable |
|---|---|---|
| 1 — Foundation | 1.5 days | Build passes, types + data ready |
| 2 — Components | 2 days | Full chat UI component library |
| 3 — Pages | 1 day | All routes live with real data |
| 4 — SEO | 0.5 day | OG, sitemap, robots complete |
