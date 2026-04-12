import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { getInterviewMeta } from '@/data/interviews/meta';

export const runtime = 'edge';

export function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  const meta = id ? getInterviewMeta(id) : null;

  // Satori (used by ImageResponse) doesn't render emoji without a custom emoji font.
  // Use plain text labels instead.
  const modelLabel = meta?.aiModel === 'claude' ? 'Claude AI' : 'Gemini AI';
  const title = meta?.title ?? 'Unity 개발자 모의면접';
  const tags = (meta?.tags ?? ['Unity', 'C#']).slice(0, 4);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          padding: '64px',
          background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 100%)',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 22, color: '#aaa', marginBottom: 20 }}>
          {`${modelLabel} 모의면접 포트폴리오`}
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            lineHeight: 1.2,
            marginBottom: 32,
          }}
        >
          {title}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {tags.map((tag) => (
            <span
              key={tag}
              style={{
                background: 'rgba(99,102,241,0.3)',
                border: '1px solid rgba(99,102,241,0.6)',
                borderRadius: 8,
                padding: '6px 16px',
                fontSize: 20,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate' },
    },
  );
}
