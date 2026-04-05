---
name: portfolio-seo
description: Portfolio SEO optimization for Next.js sites. Use this skill when implementing SEO metadata, OG images, JSON-LD structured data, sitemap.xml, robots.txt, or hreflang for Korean portfolio content. Triggers on: SEO, 메타태그, OG 이미지, sitemap, robots.txt, 검색엔진 최적화, structured data, JSON-LD, open graph, twitter card, generateMetadata.
---

# Portfolio SEO Skill

Comprehensive SEO implementation guide for Next.js 15 App Router portfolio sites with Korean content.

## When to Apply

Use this skill when:
- Adding `generateMetadata` or static `metadata` to pages
- Creating OG images with `next/og`
- Adding JSON-LD structured data
- Generating `sitemap.xml` or `robots.txt`
- Setting up hreflang for Korean/English content

---

## 1. Page Metadata (`generateMetadata`)

### Interview Page Pattern

```typescript
// app/interviews/[id]/page.tsx
import type { Metadata } from 'next';
import { getInterview } from '@/data/interviews';

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  const interview = getInterview(params.id);
  if (!interview) return {};

  return {
    title: `${interview.title} | Unity 모의면접 포트폴리오`,
    description: `${interview.aiModel === 'claude' ? 'Claude' : 'Gemini'}와 함께한 Unity ${interview.topic} 실무면접 모의 연습. ${interview.tags.join(', ')} 관련 심화 질문과 답변.`,
    keywords: ['Unity', 'C#', '게임개발자', '기술면접', ...interview.tags],
    openGraph: {
      title: interview.title,
      description: `AI와 함께한 Unity 개발자 모의면접`,
      images: [`/api/og?id=${interview.id}`],
      type: 'article',
      locale: 'ko_KR',
    },
    twitter: {
      card: 'summary_large_image',
      title: interview.title,
      images: [`/api/og?id=${interview.id}`],
    },
    alternates: {
      canonical: `/interviews/${interview.id}`,
    },
  };
}
```

---

## 2. OG Image Generation (`next/og`)

```typescript
// app/api/og/route.tsx
import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { getInterview } from '@/data/interviews';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  const interview = id ? getInterview(id) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'flex-start',
          padding: '60px',
          background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 100%)',
          color: 'white',
        }}
      >
        <div style={{ fontSize: 20, color: '#888', marginBottom: 16 }}>
          {interview?.aiModel === 'claude' ? '🤖 Claude' : '✨ Gemini'} 모의면접
        </div>
        <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.2 }}>
          {interview?.title ?? 'Unity 개발자 모의면접'}
        </div>
        <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
          {(interview?.tags ?? ['Unity', 'C#']).slice(0, 4).map(tag => (
            <span
              key={tag}
              style={{
                background: 'rgba(99,102,241,0.3)',
                border: '1px solid rgba(99,102,241,0.6)',
                borderRadius: 8, padding: '4px 12px', fontSize: 18,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
```

---

## 3. JSON-LD Structured Data

```typescript
// components/JsonLd.tsx  (Server Component)
interface InterviewJsonLdProps {
  interview: InterviewSession;
}

export function InterviewJsonLd({ interview }: InterviewJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: interview.title,
    datePublished: interview.date,
    author: {
      '@type': 'Person',
      name: '안은성',  // 실제 이름으로 교체
    },
    keywords: interview.tags.join(', '),
    inLanguage: 'ko',
    about: {
      '@type': 'Thing',
      name: `Unity ${interview.topic}`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
```

Usage in page:
```tsx
// app/interviews/[id]/page.tsx
import { InterviewJsonLd } from '@/components/JsonLd';
// In <head> or at top of page component:
<InterviewJsonLd interview={interview} />
```

---

## 4. Sitemap (`app/sitemap.ts`)

```typescript
import { MetadataRoute } from 'next';
import { interviews } from '@/data/interviews';

export default function sitemap(): MetadataRoute.Sitemap {
  const interviewUrls = interviews.map(i => ({
    url: `https://your-domain.com/interviews/${i.id}`,
    lastModified: new Date(i.date),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: 'https://your-domain.com',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: 'https://your-domain.com/interviews',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...interviewUrls,
  ];
}
```

---

## 5. Robots (`app/robots.ts`)

```typescript
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://your-domain.com/sitemap.xml',
  };
}
```

---

## 6. Root Layout Metadata

```typescript
// app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL('https://your-domain.com'),
  title: {
    default: 'Unity 개발자 모의면접 포트폴리오',
    template: '%s | Unity 모의면접 포트폴리오',
  },
  description: 'Claude, Gemini와 함께한 Unity 게임 개발자 실무면접 모의연습 기록',
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: 'Unity 모의면접 포트폴리오',
  },
};
```

---

## Checklist

- [ ] `metadataBase` set in root layout
- [ ] Each page has `generateMetadata` or static `metadata`
- [ ] OG image route exists at `/api/og`
- [ ] `sitemap.ts` covers all public routes
- [ ] `robots.ts` created
- [ ] JSON-LD added to interview detail pages
- [ ] `canonical` URL set per page
