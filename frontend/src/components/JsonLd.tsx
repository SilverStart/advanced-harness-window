import type { InterviewSession } from '@/types/interview';

export function InterviewJsonLd({ session }: { session: InterviewSession }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: session.title,
    datePublished: session.date,
    inLanguage: 'ko',
    keywords: session.tags.join(', '),
    about: {
      '@type': 'Thing',
      name: `Unity ${session.topic}`,
    },
    author: {
      '@type': 'Person',
      name: process.env.NEXT_PUBLIC_AUTHOR_NAME ?? '안은성',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
