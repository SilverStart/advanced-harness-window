import type { Metadata } from 'next';
import { interviews } from '@/data/interviews';
import { InterviewCard } from '@/components/portfolio/InterviewCard';

export const metadata: Metadata = {
  title: '모의면접 목록',
  description: 'Claude, Gemini와 함께한 Unity 개발자 실무면접 모의연습 기록 모음',
};

export default function InterviewsPage() {
  return (
    <main className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
      <div className="max-w-2xl mx-auto px-4 py-16">

        {/* Header */}
        <div className="mb-12">
          <p className="text-xs font-mono text-[#8b949e] mb-3 tracking-widest uppercase">
            // portfolio / mock-interviews
          </p>
          <h1 className="text-3xl font-bold text-[#e6edf3] tracking-tight mb-3">
            모의면접 기록
          </h1>
          <p className="text-[#8b949e] text-sm leading-relaxed">
            AI 면접관과 진행한 Unity 개발자 기술면접 연습 세션 모음입니다.
            <br />
            질문에 모르는 부분은 모범 답안을 요청하며 학습했습니다.
          </p>
          <div className="mt-4 h-px bg-gradient-to-r from-[#30363d] via-[#30363d] to-transparent" />
        </div>

        {/* Session count */}
        <p className="text-xs font-mono text-[#8b949e] mb-4">
          {interviews.length} session{interviews.length !== 1 ? 's' : ''} found
        </p>

        {/* Cards */}
        {interviews.length === 0 ? (
          <div className="text-center py-20 text-[#8b949e] font-mono text-sm">
            // 아직 등록된 면접이 없습니다
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {[...interviews].sort((a, b) => b.date.localeCompare(a.date)).map((session) => (
              <InterviewCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
