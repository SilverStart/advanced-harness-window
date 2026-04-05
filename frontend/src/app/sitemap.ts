import type { MetadataRoute } from 'next';
import { interviews } from '@/data/interviews';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://example.com';

  const interviewUrls: MetadataRoute.Sitemap = interviews.map((session) => ({
    url: `${baseUrl}/interviews/${session.id}`,
    lastModified: new Date(session.date) ?? new Date(),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    { url: `${baseUrl}/interviews`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    ...interviewUrls,
  ];
}
