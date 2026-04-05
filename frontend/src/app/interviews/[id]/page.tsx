import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { interviews, getInterview } from '@/data/interviews';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { ChatContainer } from '@/components/chat/ChatContainer';
import { InterviewJsonLd } from '@/components/JsonLd';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return interviews.map((session) => ({ id: session.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const session = getInterview(id);
  if (!session) return { title: 'Not Found', robots: { index: false } };

  const modelLabel = session.aiModel === 'claude' ? 'Claude' : 'Gemini';

  return {
    title: session.title,
    description: `${modelLabel}와 함께한 Unity ${session.topic} 실무면접 모의연습. ${session.tags.join(', ')} 관련 심화 질문과 답변.`,
    keywords: ['Unity', 'C#', '게임개발자', '기술면접', '모의면접', ...session.tags],
    openGraph: {
      title: session.title,
      description: `AI와 함께한 Unity 개발자 모의면접`,
      images: [`/api/og?id=${session.id}`],
      type: 'article',
    },
    alternates: {
      canonical: `/interviews/${session.id}`,
    },
  };
}

export default async function InterviewDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = getInterview(id);

  if (!session) notFound();

  return (
    <>
      <InterviewJsonLd session={session} />
      <div className="chat-surface flex flex-col min-h-screen">
        <h1 className="sr-only">{session.title}</h1>
        <ChatHeader session={session} />
        <ChatContainer session={session} />
      </div>
    </>
  );
}
