import Link from 'next/link';
import type { InterviewSession } from '@/types/interview';
import { DIFFICULTY_LABEL, DIFFICULTY_STYLE, AI_MODEL_STYLE } from '@/const/interview';
import { cn } from '@/lib/utils';

interface InterviewCardProps {
  session: InterviewSession;
}

export function InterviewCard({ session }: InterviewCardProps) {
  const model = AI_MODEL_STYLE[session.aiModel];

  return (
    <Link href={`/interviews/${session.id}`} aria-label={`면접 세션 보기: ${session.title}`}>
      <article
        className={cn(
          'group relative bg-[#161b22] border border-[#30363d] rounded-xl p-5 transition-all duration-300',
          model.glow,
        )}
      >
        {/* Top meta row */}
        <div className="flex items-center gap-2 text-xs font-mono text-[#8b949e] mb-3">
          <span className={cn('flex items-center gap-1.5 font-semibold', model.label)}>
            <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full', model.dot)} />
            {model.name}
          </span>
          <span className="text-[#30363d]">/</span>
          <span>{new Date(session.date).toLocaleDateString('ko-KR')}</span>
          <span className="text-[#30363d]">/</span>
          <span>{session.messageCount} msgs</span>
        </div>

        {/* Title */}
        <h2 className="font-bold text-[#e6edf3] text-base leading-snug mb-4 group-hover:text-white transition-colors">
          {session.title}
        </h2>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          <span
            className={cn(
              'text-[0.68rem] font-semibold font-mono px-2 py-0.5 rounded border',
              DIFFICULTY_STYLE[session.difficulty],
            )}
          >
            {DIFFICULTY_LABEL[session.difficulty].toUpperCase()}
          </span>
          {session.tags.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="text-[0.68rem] font-mono px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d]"
            >
              {tag}
            </span>
          ))}
          {session.tags.length > 5 && (
            <span className="text-[0.68rem] font-mono px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d]">
              +{session.tags.length - 5}
            </span>
          )}
        </div>

        {/* Arrow indicator */}
        <span aria-hidden="true" className="absolute right-5 top-1/2 -translate-y-1/2 text-[#30363d] text-lg group-hover:text-[#8b949e] group-hover:translate-x-1 transition-all duration-200">
          →
        </span>
      </article>
    </Link>
  );
}
