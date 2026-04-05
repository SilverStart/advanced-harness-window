# Interview Portfolio - Context & Decisions

## Status
- Phase: Not started
- Progress: 0 / 23 tasks complete
- Last Updated: 2026-04-02

## Key Files

**Modified** (existing files that need changes):
- `frontend/next.config.ts` — add `esmExternals: true` and Turbopack `resolveExtensions` for react-markdown ESM
- `frontend/src/components/layout/Navbar.tsx` — add "About" (`/about`) and "Interviews" (`/interviews`) to `navLinks` array
- `frontend/src/types/index.ts` — re-export from `./interview` (barrel update)

**New — Types & Data**:
- `frontend/src/types/interview.ts` — `InterviewSession`, `Message`, `CodeBlock` interfaces
- `frontend/src/data/interviews/index.ts` — typed loader functions: `getAllSessions()`, `getSessionById(id)`
- `frontend/src/data/interviews/sample-unity-physics.json` — sample data: Unity Physics interview, 10+ messages, C# code blocks

**New — Library**:
- `frontend/src/lib/shiki.ts` — singleton `getHighlighter()` that caches the shiki `Highlighter` instance across server requests; exports `highlightCode(code, lang)` returning HTML string

**New — Portfolio Components**:
- `frontend/src/components/portfolio/TopicBadge.tsx` — CVA variant badge for topic/difficulty
- `frontend/src/components/portfolio/InterviewCard.tsx` — shadcn `Card` wrapper for list grid

**New — Chat Components**:
- `frontend/src/components/chat/CodeBlock.tsx` — `async` Server Component; calls `highlightCode()` from shiki singleton; renders `<div dangerouslySetInnerHTML>` with copy button (client island)
- `frontend/src/components/chat/ChatBubble.tsx` — `"use client"`; `react-markdown` with `remarkGfm`; custom `components` map overrides `code` to `CodeBlock`
- `frontend/src/components/chat/MessageReveal.tsx` — `"use client"` motion thin shell; `motion.div` with `initial/animate/transition` props; accepts RSC `children`
- `frontend/src/components/chat/TypingIndicator.tsx` — three animated dots; used as `<Suspense fallback>` while `CodeBlock` resolves
- `frontend/src/components/chat/ChatHeader.tsx` — RSC; title, AI model pill, date, difficulty badge
- `frontend/src/components/chat/ChatSidebar.tsx` — `"use client"` for mobile collapse; list of session links
- `frontend/src/components/chat/ChatContainer.tsx` — RSC orchestrator; maps `messages` to `<MessageReveal><ChatBubble></MessageReveal>` with `content-visibility: auto` style

**New — Pages**:
- `frontend/src/app/about/page.tsx` — RSC; `generateMetadata`; personal intro + tech stack + link to `/interviews`
- `frontend/src/app/interviews/page.tsx` — RSC; `generateMetadata`; `InterviewCard` grid
- `frontend/src/app/interviews/[id]/page.tsx` — RSC; `generateStaticParams` + `generateMetadata`; `ChatContainer`

**New — SEO**:
- `frontend/src/app/api/og/route.tsx` — Edge runtime; `ImageResponse` from `next/og`; accepts `?title=&topic=` query params
- `frontend/src/app/sitemap.ts` — RSC; enumerates all static routes + interview ids
- `frontend/src/app/robots.ts` — RSC; allow all crawlers, disallow `/api/`

## Key Decisions

1. **react-markdown stays client-side, shiki stays server-side** (2026-04-02)
   - Rationale: `react-markdown` needs the browser's React reconciler for its plugin hooks and component override map; rendering it as RSC is not supported in v9. Shiki's `codeToHtml` is a pure async function returning an HTML string — perfect for RSC with no hydration cost.
   - Alternatives considered: `marked` (no React component map), `rehype-highlight` (ships client JS for highlight.js).
   - Trade-offs: The `"use client"` boundary on `ChatBubble` means the bubble renders on the client, but the code block HTML is pre-rendered as a string passed down as a prop, so syntax highlighting adds zero client JS.

2. **Shiki singleton pattern via module-level Promise cache** (2026-04-02)
   - Rationale: `getHighlighter()` from shiki is expensive — it parses TextMate grammars. Calling it per-request would cause visible latency on cold starts. A module-level `let highlighterPromise: Promise<Highlighter> | null = null` ensures it is only created once per Node.js worker process.
   - File: `frontend/src/lib/shiki.ts`
   - Alternatives: `React.cache()` — not suitable because it is per-request, not per-process.

3. **`motion` library (not `framer-motion`) for animations** (2026-04-02)
   - Rationale: The request explicitly specifies `motion` (the standalone library from the same team). It is lighter than the full `framer-motion` package and is compatible with React 19.
   - Constraint: Any file importing from `motion` must have `"use client"` at the top.
   - Pattern: `MessageReveal` is a thin wrapper that accepts RSC `children`, keeping the client boundary small.

4. **No virtualization — CSS `content-visibility: auto` only** (2026-04-02)
   - Rationale: Static interview sessions are bounded in length (20-60 messages estimated). Libraries like `react-window` add complexity and require known item heights. `content-visibility: auto` skips rendering off-screen items in the browser paint pass with zero JS.
   - Implementation: Each message wrapper div gets `style={{ contentVisibility: 'auto', containIntrinsicSize: '0 120px' }}`.

5. **`generateStaticParams` on `/interviews/[id]`** (2026-04-02)
   - Rationale: All data is static JSON. Pre-rendering at build time means zero server compute per request and optimal LCP.
   - Trade-off: Adding a new interview JSON file requires a rebuild. Acceptable for a portfolio site.

6. **OG image via `next/og` (not `@vercel/og`)** (2026-04-02)
   - Rationale: `next/og` is bundled with Next.js 15 — no extra install. The import path changed from `@vercel/og` to `next/og` in Next.js 13.3+.
   - Edge runtime: The route uses `export const runtime = 'edge'` for global low-latency.

7. **`esmExternals: true` in `next.config.ts`** (2026-04-02)
   - Rationale: `react-markdown` v9+ and `remark-gfm` v4+ are pure ESM packages. Without this flag, Webpack's CommonJS transform fails to process them.
   - Note: Turbopack (used in `pnpm dev`) handles ESM natively. The flag is needed only for `pnpm build` (Webpack). Both environments need the config for consistent behavior.

## Data Schema

```typescript
// frontend/src/types/interview.ts

export interface CodeBlock {
  language: string;   // e.g. "csharp", "json", "bash"
  code: string;
}

export interface Message {
  role: "interviewer" | "interviewee";
  content: string;          // markdown string
  codeBlocks?: CodeBlock[]; // extracted for pre-rendering reference (optional)
}

export interface InterviewSession {
  id: string;               // used as URL slug, e.g. "unity-physics-001"
  title: string;
  date: string;             // ISO 8601, e.g. "2025-11-10"
  aiModel: "claude" | "gemini";
  topic: string;            // e.g. "Unity Physics System"
  difficulty: "junior" | "mid" | "senior";
  messageCount: number;
  tags: string[];           // e.g. ["Rigidbody", "Collisions", "C#"]
  messages: Message[];
}
```

## API Endpoints

Not applicable — no backend involved. All data access is via:
- `getAllSessions()` — reads all JSON files from `src/data/interviews/`, returns `InterviewSession[]` sorted by date desc
- `getSessionById(id: string)` — finds session where `session.id === id`, throws `notFound()` if missing

## Testing Notes

- Run `pnpm build` after Phase 1 config changes to verify ESM compatibility before writing any components.
- After Phase 2, open `/interviews/[id]` in the dev server and verify C# code has syntax highlighting in the browser with DevTools showing no client-side shiki JS in the network tab.
- After Phase 4, run `npx lhci autorun` from `frontend/` and confirm SEO = 100.

## Color Token Reference (from `globals.css`)

Relevant tokens for chat UI design:
- Interviewer bubble background: `bg-gray-100` / `text-gray-900`
- Interviewee bubble background: `bg-primary` (`#4A6CF7`) / `text-white`
- Card border: `border-border` (`#E5E7EB`)
- Difficulty badge colors: use existing `badge` variants — `success` (junior), `warning` (mid), `destructive` (senior)
- AI model pill: `bg-secondary` for Claude, `bg-accent-muted` for Gemini

## Known Issues / Watchpoints

- **Turbopack + shiki**: Shiki uses dynamic `import()` for grammar files internally. Turbopack handles this but may log warnings in dev. This is cosmetic — production build is unaffected.
- **`dangerouslySetInnerHTML` in `CodeBlock`**: The HTML comes from shiki which generates it server-side from trusted static JSON — this is safe. Add a comment to the component noting the source is trusted.
- **`content-visibility` browser support**: Supported in all target browsers (Chrome, Firefox, Safari 15.4+, Edge). The `browserslist` in `package.json` covers `last 2` versions of all four — no polyfill needed.
- **Navbar active link highlighting**: The current `Navbar` has no active link detection. Consider adding `usePathname()` from `next/navigation` to highlight the current route — this is a small enhancement, not a blocker.
