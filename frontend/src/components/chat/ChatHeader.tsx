import type { InterviewSession } from '@/types/interview';
import { DIFFICULTY_LABEL, DIFFICULTY_STYLE, AI_MODEL_STYLE } from '@/const/interview';
import { cn } from '@/lib/utils';

interface ChatHeaderProps {
  session: InterviewSession;
}

export function ChatHeader({ session }: ChatHeaderProps) {
  const model = AI_MODEL_STYLE[session.aiModel];

  return (
    <div className={cn(
      'border-b border-[#30363d] bg-[#161b22] px-6 py-4 flex flex-col gap-3',
    )}>
      {/* Top row: model indicator + meta */}
      <div className="flex items-center gap-3 text-xs text-[#8b949e] font-mono">
        <span className={cn('flex items-center gap-1.5 font-semibold', model.label)}>
          <span aria-hidden="true" className={cn('w-2 h-2 rounded-full', model.dot)} />
          {model.name} 면접관
        </span>
        <span className="text-[#30363d]">|</span>
        <span>{new Date(session.date).toLocaleDateString('ko-KR')}</span>
        <span className="text-[#30363d]">|</span>
        <span>{session.messageCount} messages</span>
      </div>

      {/* Title */}
      <h2 className="text-lg font-bold text-[#e6edf3] tracking-tight leading-snug">
        {session.title}
      </h2>

      {/* Tags row */}
      <div className="flex flex-wrap gap-1.5">
        <span
          className={cn(
            'text-[0.7rem] font-semibold font-mono px-2 py-0.5 rounded border',
            DIFFICULTY_STYLE[session.difficulty],
          )}
        >
          {DIFFICULTY_LABEL[session.difficulty].toUpperCase()}
        </span>
        {session.tags.map((tag) => (
          <span
            key={tag}
            className="text-[0.7rem] font-mono px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e] border border-[#30363d]"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
