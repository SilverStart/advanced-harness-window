# Interview Portfolio - Task Checklist

## Status Legend
- [ ] Not started
- [🔄] In progress
- [✅] Complete
- [❌] Blocked
- [⏭️] Skipped

## Progress Summary
0 / 23 tasks complete (0%)

---

## Phase 1: Foundation
> Goal: Build passes, ESM config patched, types defined, sample data authored.

- [ ] **Install new npm packages**
  - File: `frontend/package.json` (run from `frontend/`)
  - Details: `pnpm add react-markdown remark-gfm shiki motion` and `pnpm add -D @types/react-markdown` (if types not bundled)
  - Acceptance: `pnpm install` completes with no peer-dep errors; packages appear in `package.json` dependencies
  - Size: S
  - Dependencies: none

- [ ] **Patch `next.config.ts` for ESM and Turbopack**
  - File: `frontend/next.config.ts`
  - Details: Add `experimental: { esmExternals: true }` (merge with existing `cssChunking: 'strict'`). Add Turbopack `resolveExtensions` under `experimental.turbo` if needed for remark plugins. Confirm existing `compress`, `poweredByHeader`, and `images` config is preserved.
  - Acceptance: `pnpm build` produces no "Cannot use import statement in a CommonJS module" errors
  - Size: S
  - Dependencies: packages installed

- [ ] **Define interview TypeScript types**
  - File: `frontend/src/types/interview.ts` (new file)
  - Details: Export `CodeBlock`, `Message`, `InterviewSession` interfaces exactly as specified in the schema section of context doc. Add JSDoc comments on each field.
  - Acceptance: `pnpm build` shows no type errors; VS Code autocomplete works on the interfaces
  - Size: S
  - Dependencies: none

- [ ] **Re-export interview types from the barrel**
  - File: `frontend/src/types/index.ts`
  - Details: Add `export type * from './interview';` at the bottom of the existing barrel. Keep existing `NavItem`, `Feature`, `Review` exports intact.
  - Acceptance: `import { InterviewSession } from '@/types'` resolves without error
  - Size: S
  - Dependencies: `interview.ts` created

- [ ] **Create data loader module**
  - File: `frontend/src/data/interviews/index.ts` (new file)
  - Details: Implement two functions:
    - `getAllSessions(): InterviewSession[]` — imports all JSON files statically (use `require()` or static import array), sorts by `date` descending, returns array
    - `getSessionById(id: string): InterviewSession` — finds by `session.id`, calls `notFound()` from `next/navigation` if not found
  - Acceptance: TypeScript compiles; calling `getAllSessions()` in a Server Component returns typed data
  - Size: S
  - Dependencies: types defined

- [ ] **Author sample interview JSON**
  - File: `frontend/src/data/interviews/sample-unity-physics.json` (new file)
  - Details:
    - `id`: `"unity-physics-001"`
    - `title`: `"Unity Physics System Deep Dive"`
    - `date`: `"2025-11-10"`
    - `aiModel`: `"claude"`
    - `topic`: `"Unity Physics System"`
    - `difficulty`: `"mid"`
    - `tags`: `["Rigidbody", "Collisions", "FixedUpdate", "C#", "Physics Layers"]`
    - `messages`: minimum 10 turns alternating interviewer/interviewee; at least 3 messages must contain fenced C# code blocks (markdown format, e.g. ` ```csharp ... ``` `)
    - Realistic content: questions about `Rigidbody.AddForce`, `OnCollisionEnter`, `Physics.Raycast`, `FixedUpdate` vs `Update`, layer masks
  - Acceptance: JSON validates (`JSON.parse` succeeds); file satisfies `InterviewSession` TypeScript type
  - Size: M
  - Dependencies: types defined

- [ ] **Add Interviews and About links to Navbar**
  - File: `frontend/src/components/layout/Navbar.tsx`
  - Details: In the `navLinks` array (line 10), add `{ label: "About", href: "/about" }` and `{ label: "Interviews", href: "/interviews" }`. Optionally add `usePathname()` from `next/navigation` to apply `text-primary` class to the active link.
  - Acceptance: Both links appear in desktop nav and mobile menu; clicking navigates correctly
  - Size: S
  - Dependencies: none (pages can be stubs initially)

---

## Phase 2: Core Components
> Goal: All chat UI primitives built, individually renderable, matching existing design tokens.

- [ ] **`TopicBadge` component**
  - File: `frontend/src/components/portfolio/TopicBadge.tsx` (new file)
  - Details:
    - Use CVA and `cn()` following the same pattern as `frontend/src/components/ui/badge.tsx`
    - Variants: `difficulty` (`junior` → `success` badge styles, `mid` → `warning`, `senior` → `destructive`) and `topic` (neutral `secondary` variant for arbitrary topic strings)
    - Export `TopicBadge` and `topicBadgeVariants`
    - Props: `label: string`, `variant: 'junior' | 'mid' | 'senior' | 'topic'`
  - Acceptance: Renders with correct background color per variant; no TypeScript errors
  - Size: S
  - Dependencies: Phase 1 types

- [ ] **`InterviewCard` component**
  - File: `frontend/src/components/portfolio/InterviewCard.tsx` (new file)
  - Details:
    - Compose `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` from `@/components/ui/card`
    - Props: `session: InterviewSession`
    - Layout: title + date in header; topic, difficulty `TopicBadge`, and tags row in content; "View Interview" `Button` (variant `outline`) linking to `/interviews/[id]` in footer
    - Wrap card in a `<Link href={/interviews/${session.id}}>` using `asChild` on `Button` or plain anchor on card
    - Apply `card-hover` utility class (defined in `globals.css`)
  - Acceptance: Card renders all session metadata; hover effect works; clicking navigates to detail page
  - Size: M
  - Dependencies: `TopicBadge` done, Phase 1 types

- [ ] **`shiki` singleton helper**
  - File: `frontend/src/lib/shiki.ts` (new file)
  - Details:
    - Module-level `let highlighterPromise: Promise<Highlighter> | null = null`
    - `getHighlighter()` function: creates the promise once with `createHighlighter({ themes: ['github-light', 'github-dark'], langs: ['csharp', 'json', 'bash', 'typescript', 'plaintext'] })`
    - `highlightCode(code: string, lang: string): Promise<string>` — calls `highlighter.codeToHtml(code, { lang, theme: 'github-light' })` and returns the HTML string; falls back to `'plaintext'` if lang is unrecognized
  - Acceptance: Calling `highlightCode('public class Foo {}', 'csharp')` returns an HTML string with `<span>` color tokens
  - Size: M
  - Dependencies: `shiki` package installed

- [ ] **`CodeBlock` Server Component**
  - File: `frontend/src/components/chat/CodeBlock.tsx` (new file)
  - Details:
    - Mark as `async` function (no `"use client"`)
    - Props: `code: string`, `language: string`
    - Call `await highlightCode(code, language)` from `src/lib/shiki.ts`
    - Render: outer `<div className="relative rounded-lg overflow-hidden my-3">`, shiki HTML via `<div dangerouslySetInnerHTML={{ __html: html }} />`, language label `<span>` in top-right corner
    - Add `/* source: trusted static JSON — shiki server-side */` comment
  - Acceptance: C# code renders with syntax colors in the browser; zero shiki JS in network tab client bundle
  - Size: M
  - Dependencies: shiki singleton done

- [ ] **`ChatBubble` component**
  - File: `frontend/src/components/chat/ChatBubble.tsx` (new file)
  - Details:
    - `"use client"` directive at top
    - Props: `message: Message`, `isInterviewer: boolean`
    - Import `ReactMarkdown` from `react-markdown`, `remarkGfm` from `remark-gfm`
    - Custom `components` prop: override `code` — if the code element has a `className` matching `/language-(\w+)/`, extract language and render `<CodeBlock code={...} language={...} />`; inline code (no language) renders `<code className="bg-gray-100 px-1 rounded text-sm font-mono">`
    - Alignment: interviewer bubbles left-aligned with `bg-gray-100 text-gray-900`; interviewee bubbles right-aligned with `bg-primary text-white`
    - Avatar placeholder: small circle with "AI" or initials
    - Role label: small `text-xs text-muted-foreground` above bubble
  - Acceptance: Markdown with bold, lists, and C# code blocks renders correctly; interviewer/interviewee styling differs
  - Size: L
  - Dependencies: `CodeBlock` done, react-markdown + remark-gfm installed

- [ ] **`MessageReveal` motion wrapper**
  - File: `frontend/src/components/chat/MessageReveal.tsx` (new file)
  - Details:
    - `"use client"` directive
    - Import `motion` from `'motion/react'`
    - Props: `children: React.ReactNode`, `index: number` (used for staggered delay)
    - Render: `<motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: index * 0.04, ease: 'easeOut' }}>{children}</motion.div>`
    - Keep the component minimal — no other logic
  - Acceptance: Messages animate in sequentially on page load; no motion JS in Lighthouse blocking time > 50ms
  - Size: S
  - Dependencies: `motion` package installed

- [ ] **`TypingIndicator` component**
  - File: `frontend/src/components/chat/TypingIndicator.tsx` (new file)
  - Details:
    - `"use client"` directive (needs CSS animation)
    - Three `<span>` dots with staggered `animation-delay` using Tailwind `animate-bounce` or custom pulse
    - Used as `<Suspense fallback={<TypingIndicator />}>` wrapping async `CodeBlock`
    - Matches interviewer bubble visual style (left-aligned, `bg-gray-100`)
  - Acceptance: Three dots pulse in sequence; renders only during Suspense resolution
  - Size: S
  - Dependencies: none

- [ ] **`ChatHeader` component**
  - File: `frontend/src/components/chat/ChatHeader.tsx` (new file)
  - Details:
    - RSC (no `"use client"`)
    - Props: `session: InterviewSession`
    - Layout: session `title` as `<h1>`, formatted `date` (use `Intl.DateTimeFormat`), `aiModel` pill (text "Claude" with a distinct color vs "Gemini"), `difficulty` `TopicBadge`, `messageCount` count, tags list using `TopicBadge` variant `'topic'`
    - Use `bg-white border-b border-border sticky top-16 z-10` for the sticky header below the Navbar
  - Acceptance: All metadata renders; header stays sticky while scrolling the chat
  - Size: S
  - Dependencies: `TopicBadge` done, Phase 1 types

- [ ] **`ChatSidebar` component**
  - File: `frontend/src/components/chat/ChatSidebar.tsx` (new file)
  - Details:
    - `"use client"` for mobile collapse toggle (useState)
    - Props: `sessions: Pick<InterviewSession, 'id' | 'title' | 'topic' | 'difficulty'>[]`, `currentId: string`
    - Desktop (`md:` breakpoint): sticky vertical list on the right side, `w-64`, each item is a `<Link>` with active highlight when `id === currentId`
    - Mobile: collapsible drawer triggered by a "Sessions" button; `max-h-0` / `max-h-96` transition (same pattern as mobile Navbar)
  - Acceptance: Sidebar renders on desktop; collapses on mobile; active session is highlighted
  - Size: M
  - Dependencies: Phase 1 types, Phase 1 data loader (for all sessions)

- [ ] **`ChatContainer` component**
  - File: `frontend/src/components/chat/ChatContainer.tsx` (new file)
  - Details:
    - RSC (no `"use client"`)
    - Props: `session: InterviewSession`, `allSessions: Pick<InterviewSession, 'id' | 'title' | 'topic' | 'difficulty'>[]`
    - Layout: CSS grid `grid-cols-1 md:grid-cols-[1fr_256px]`; left column is scrollable chat, right column is `ChatSidebar`
    - Maps `session.messages` to:
      ```tsx
      <MessageReveal index={i} key={i}>
        <Suspense fallback={<TypingIndicator />}>
          <ChatBubble message={msg} isInterviewer={msg.role === 'interviewer'} />
        </Suspense>
      </MessageReveal>
      ```
    - Each message wrapper div: `style={{ contentVisibility: 'auto', containIntrinsicSize: '0 120px' }}`
    - `ChatHeader` rendered above the message list
  - Acceptance: Full chat renders; sidebar visible on desktop; `content-visibility` confirmed in DevTools Rendering tab
  - Size: M
  - Dependencies: All Phase 2 components above done

---

## Phase 3: Pages and Routes
> Goal: All three public routes render with real data and correct metadata.

- [ ] **`/about` page**
  - File: `frontend/src/app/about/page.tsx` (new file)
  - Details:
    - RSC; import `Navbar` and `Footer` from layout components (follow pattern in `src/app/page.tsx`)
    - `generateMetadata` export: `title: 'About | Portfolio'`, `description`, `openGraph` with `url: '/about'`, `images: [{ url: '/api/og?title=About' }]`
    - Content sections: hero intro paragraph, tech stack grid (Unity, C#, Next.js, React, TypeScript, Firebase), link to `/interviews` as a large `Button`
    - Responsive: `max-w-3xl mx-auto px-6 py-20` container
  - Acceptance: Page renders at `/about`; metadata in `<head>` includes OG tags; no TypeScript errors
  - Size: M
  - Dependencies: Navbar/Footer exist (already done), Phase 4 OG route (can stub `generateMetadata` images URL first)

- [ ] **`/interviews` list page**
  - File: `frontend/src/app/interviews/page.tsx` (new file)
  - Details:
    - RSC
    - Call `getAllSessions()` from `src/data/interviews/index.ts`
    - `generateMetadata`: `title: 'Mock Interviews | Portfolio'`, `description: 'Unity developer mock interview sessions with AI'`, OG image URL `/api/og?title=Mock%20Interviews`
    - Layout: page title `<h1>`, subtitle, responsive grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6`
    - Map sessions to `<InterviewCard session={s} key={s.id} />`
    - Empty state: if no sessions, render a `<p>` placeholder
  - Acceptance: Page renders at `/interviews`; `InterviewCard` for each JSON file displayed; LCP < 2000ms
  - Size: M
  - Dependencies: `InterviewCard` done, data loader done

- [ ] **`/interviews/[id]` detail page**
  - File: `frontend/src/app/interviews/[id]/page.tsx` (new file)
  - Details:
    - RSC
    - `generateStaticParams`: returns `getAllSessions().map(s => ({ id: s.id }))`
    - `generateMetadata({ params })`: calls `getSessionById(params.id)`, returns `{ title: session.title, description: session.topic, openGraph: { images: [{ url: /api/og?title=${encodeURIComponent(session.title)}&topic=${encodeURIComponent(session.topic)} }] } }`
    - Page body: `<Navbar />`, `<main className="pt-16 min-h-screen">`, `<ChatContainer session={session} allSessions={getAllSessions()} />`
  - Acceptance: `/interviews/unity-physics-001` renders full chat; back-nav to `/interviews` works; `getStaticParams` generates one entry per JSON file
  - Size: M
  - Dependencies: `ChatContainer` done, data loader done

---

## Phase 4: SEO and Infrastructure
> Goal: OG images, sitemap, and robots complete; Lighthouse SEO = 100.

- [ ] **`sitemap.ts`**
  - File: `frontend/src/app/sitemap.ts` (new file)
  - Details:
    - Default export returning `MetadataRoute.Sitemap`
    - Static routes: `/`, `/about`, `/interviews` with `changeFrequency: 'monthly'`, `priority: 0.8`
    - Dynamic routes: map `getAllSessions()` to `/interviews/${id}` entries with `lastModified: new Date(session.date)`, `changeFrequency: 'yearly'`, `priority: 0.7`
    - Base URL: use `process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'`
  - Acceptance: Visiting `/sitemap.xml` returns valid XML with all routes listed
  - Size: S
  - Dependencies: data loader done

- [ ] **`robots.ts`**
  - File: `frontend/src/app/robots.ts` (new file)
  - Details:
    - Default export returning `MetadataRoute.Robots`
    - `rules: { userAgent: '*', allow: '/', disallow: '/api/' }`
    - `sitemap: '${process.env.NEXT_PUBLIC_SITE_URL}/sitemap.xml'`
  - Acceptance: Visiting `/robots.txt` returns correct directives
  - Size: S
  - Dependencies: none

- [ ] **OG image API route**
  - File: `frontend/src/app/api/og/route.tsx` (new file)
  - Details:
    - `export const runtime = 'edge'`
    - Import `ImageResponse` from `'next/og'`
    - Read `title` and `topic` from `request.nextUrl.searchParams`
    - Return `new ImageResponse(...)` — 1200×630px card with:
      - Background: `#4A6CF7` (primary color from design tokens)
      - White title text (large, bold)
      - Topic subtitle in `#FFE066` (accent color)
      - "Portfolio" branding in top-left corner
    - Export `GET` handler function
  - Acceptance: `GET /api/og?title=Test&topic=Unity` returns a PNG image; OG image preview tools (e.g. opengraph.xyz) show the card
  - Size: M
  - Dependencies: none (standalone route)

---

## Deployment Checklist
- [ ] `pnpm build` passes with zero TypeScript and ESLint errors
- [ ] `pnpm lint` passes
- [ ] All three pages render correctly in production build (`pnpm start`)
- [ ] `/sitemap.xml` is accessible and valid
- [ ] `/robots.txt` is accessible
- [ ] `/api/og?title=Test&topic=Unity` returns a 1200×630 image
- [ ] OG image URLs are absolute (include domain) in production `generateMetadata`
- [ ] `NEXT_PUBLIC_SITE_URL` environment variable documented in `.env.example` or project README

---

## Notes

**Blockers / Questions:**
- Confirm `pnpm build` ESM compatibility after Phase 1 config changes before writing any components. If the build fails, investigate `experimental.turbo.resolveExtensions` settings.
- `shiki` v1.x API differs from v0.x. Use the v1 API: `createHighlighter()` (not `getHighlighter()`), `codeToHtml()` (not `highlight()`). Verify the installed version with `pnpm list shiki`.

**Discoveries During Implementation:**
_(Update this section as you work through the tasks)_
