import { Suspense } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import type { Message } from '@/types/interview';
import { AI_MODEL_STYLE } from '@/const/interview';
import { CodeBlock } from './CodeBlock';
import { cn } from '@/lib/utils';

interface ChatBubbleProps {
  message: Message;
  aiModel?: 'claude' | 'gemini';
}

const markdownComponents: Components = {
  code({ className, children }) {
    const match = /language-(\w+)/.exec(className || '');
    const codeStr = String(children).replace(/\n$/, '');
    if (match) {
      return (
        <Suspense
          fallback={
            <pre className="bg-[#0d1117] rounded-lg p-4 overflow-x-auto text-xs text-white/50 font-mono my-3">
              {codeStr}
            </pre>
          }
        >
          <CodeBlock code={codeStr} language={match[1]} />
        </Suspense>
      );
    }
    return (
      <code className="bg-[#1f2937] border border-[#374151] rounded px-1.5 py-0.5 text-[0.82em] font-mono text-[#e6edf3]">
        {children}
      </code>
    );
  },
};

export function ChatBubble({ message, aiModel = 'claude' }: ChatBubbleProps) {
  const isInterviewer = message.role === 'interviewer';
  const meta = AI_MODEL_STYLE[aiModel];

  return (
    <div
      className={cn(
        'flex gap-3 items-start',
        isInterviewer ? 'justify-start' : 'justify-end',
      )}
    >
      {/* AI Avatar */}
      {isInterviewer && (
        <div
          role="img"
          aria-label={meta.name}
          className={cn(
            'flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold ring-1 ring-white/10',
            meta.avatarClass,
          )}
        >
          {meta.label}
        </div>
      )}

      <div className={cn('flex flex-col gap-1', isInterviewer ? 'items-start' : 'items-end')}>
        {/* Role label */}
        <span
          className={cn(
            'text-[0.7rem] font-mono tracking-wider uppercase px-1',
            isInterviewer ? meta.roleLabel : 'text-[#8b949e]',
          )}
        >
          {isInterviewer ? meta.name : '나'}
        </span>

        {/* Bubble */}
        <div
          className={cn(
            'max-w-[78%] rounded-xl px-4 py-3 text-sm',
            isInterviewer
              ? meta.bubbleClass
              : 'bg-[#1c2333] border border-[#30363d] border-r-[#4a6cf7]/50 border-r-2 shadow-[0_2px_12px_rgba(0,0,0,0.4)] text-[#c9d1d9]',
          )}
        >
          {isInterviewer ? (
            <div className="chat-prose">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeSanitize]}
                components={markdownComponents}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="whitespace-pre-wrap leading-relaxed text-[#c9d1d9]">
              {message.content}
            </p>
          )}

          {message.codeBlocks?.map((block, i) => (
            <Suspense
              key={`${block.language}-${i}`}
              fallback={
                <pre className="bg-[#0d1117] rounded-lg p-4 overflow-x-auto text-xs text-white/50 font-mono my-3">
                  {block.code}
                </pre>
              }
            >
              <CodeBlock code={block.code} language={block.language} />
            </Suspense>
          ))}
        </div>
      </div>

      {/* My avatar */}
      {!isInterviewer && (
        <div
          role="img"
          aria-label="나 (사용자)"
          className="flex-shrink-0 w-9 h-9 rounded-full bg-[#21262d] border border-[#30363d] flex items-center justify-center text-[#8b949e] text-sm font-bold ring-1 ring-white/5"
        >
          나
        </div>
      )}
    </div>
  );
}
