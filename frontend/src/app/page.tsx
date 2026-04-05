import type { Metadata } from 'next';
import Link from 'next/link';
import { interviews, getInterviewStats } from '@/data/interviews';

export const metadata: Metadata = {
  title: 'AI 모의면접 포트폴리오',
  description: 'Unity 개발자 면접 준비 과정과 AI 모의면접 포트폴리오 소개',
};

export default function HomePage() {
  const { claudeCount, geminiCount, totalMessages } = getInterviewStats(interviews);

  return (
    <main className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
      <div className="max-w-2xl mx-auto px-4 py-16">

        {/* Header */}
        <div className="mb-12">
          <p className="text-xs font-mono text-[#8b949e] mb-3 tracking-widest uppercase">
            // portfolio / about
          </p>
          <h1 className="text-3xl font-bold tracking-tight mb-4">
            AI 모의면접 포트폴리오
          </h1>
          <div className="h-px bg-gradient-to-r from-[#30363d] via-[#30363d] to-transparent mb-6" />
          <p className="text-[#8b949e] text-sm leading-relaxed">
            Unity 개발자 실무면접을 준비하면서 Claude, Gemini와 진행한 모의면접 세션을 기록한 포트폴리오입니다.
            모르는 질문은 솔직하게 모른다고 답하고, AI에게 모범 답안을 요청하여 학습했습니다.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-12">
          {[
            { label: 'Total Sessions', value: interviews.length },
            { label: 'Claude Sessions', value: claudeCount },
            { label: 'Gemini Sessions', value: geminiCount },
            { label: 'Total Messages', value: totalMessages },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 text-center"
            >
              <div className="text-2xl font-bold text-[#e6edf3] font-mono">{value}</div>
              <div className="text-[0.68rem] font-mono text-[#8b949e] mt-1 uppercase tracking-wide">
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <section className="mb-12">
          <h2 className="text-sm font-mono font-semibold text-[#8b949e] uppercase tracking-widest mb-4">
            // 진행 방식
          </h2>
          <ol className="space-y-3 list-none">
            {[
              { step: '01', text: 'AI를 면접관으로 설정하고 실무 기술 질문을 받습니다.' },
              { step: '02', text: '아는 만큼 직접 답변하고, 모를 때는 솔직하게 모른다고 말합니다.' },
              { step: '03', text: '모범 답안을 요청하고 핵심 개념을 정리합니다.' },
              { step: '04', text: '꼬리 질문을 통해 심층적인 이해를 확인합니다.' },
            ].map(({ step, text }) => (
              <li key={step} className="flex gap-4 items-start">
                <span className="flex-shrink-0 text-xs font-mono text-[#4a6cf7] mt-0.5">{step}</span>
                <p className="text-sm text-[#8b949e] leading-relaxed">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Topics */}
        <section className="mb-12">
          <h2 className="text-sm font-mono font-semibold text-[#8b949e] uppercase tracking-widest mb-4">
            // 다룬 주제
          </h2>
          <div className="flex flex-wrap gap-2">
            {Array.from(new Set(interviews.flatMap((i) => i.tags))).map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono px-2 py-1 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d]"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="border border-[#30363d] rounded-xl p-6 bg-[#161b22] text-center">
          <p className="text-sm text-[#8b949e] mb-4">면접 세션을 직접 확인해보세요.</p>
          <Link
            href="/interviews"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#e6edf3] bg-[#21262d] border border-[#30363d] hover:border-[#8b949e] px-5 py-2.5 rounded-lg transition-colors duration-200"
          >
            모의면접 기록 보기 <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
